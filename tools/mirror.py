#!/usr/bin/env python3
"""Rebuild a self-contained copy of bitcloudvps.com.

Fetches every internal page and asset reachable from the roots, saves it under
site/ with query strings stripped, and rewrites internal references to root
relative paths so the copy works from any static server.

Only real HTML attributes are rewritten: inline scripts are left byte for byte
alone, CSS url() is rewritten inside <style> blocks and style="" attributes.
"""
import argparse, collections, html, os, queue, re, sys, threading, time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin, urlsplit, unquote, quote
import urllib.error
import urllib.request

BASE = "https://bitcloudvps.com"
HOSTS = {"bitcloudvps.com", "www.bitcloudvps.com"}
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0.0.0 Safari/537.36")
ASSET_EXT = re.compile(r"\.(css|js|mjs|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|"
                       r"mp4|webm|mp3|ogg|pdf|zip|txt|xml|json|webmanifest|wasm)$", re.I)

TAG_RE = re.compile(r"""<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>""", re.S)
STYLE_RE = re.compile(r"(<style\b[^>]*>)(.*?)(</style>)", re.S | re.I)
ATTR = re.compile(r"""(?<![\w-])(src|href|xlink:href|poster|action|data-src)\s*=\s*"""
                  r"""("([^"]*)"|'([^']*)'|([^\s>"']+))""", re.I)
SRCSET = re.compile(r"""\bsrcset\s*=\s*("([^"]*)"|'([^']*)')""", re.I)
STYLE_ATTR = re.compile(r"""\bstyle\s*=\s*("([^"]*)"|'([^']*)')""", re.I)
META_RE = re.compile(r"""\b(property|name)\s*=\s*["'](og:(?:image|url)|twitter:(?:image|url))["']""", re.I)
CONTENT_RE = re.compile(r"""\bcontent\s*=\s*("([^"]*)"|'([^']*)')""", re.I)
CSS_URL = re.compile(r"""url\(\s*(['"]?)([^'")]+)\1\s*\)""", re.I)
CSS_IMPORT = re.compile(r"""@import\s+(?:url\()?['"]([^'"]+)['"]""", re.I)
BAD_CHARS = re.compile(r'["<>\\()\s,]')

META_KEYS = {"og:image", "og:url", "twitter:image", "twitter:url"}


def local_path(url):
    """Map an internal URL to (filesystem path, root-relative ref, is_page)."""
    p = urlsplit(url)
    path = unquote(p.path or "/")
    is_page = not ASSET_EXT.search(path) and not re.search(r"\.html?$", path, re.I)
    fs = path.lstrip("/")
    if path.endswith("/") or is_page:
        fs = fs.rstrip("/")
        fs = (fs + "/index.html") if fs else "index.html"
        ref = urljoin("/", quote(path if path.endswith("/") else path + "/"))
    else:
        ref = "/" + quote(path.lstrip("/"))
    return fs, ref, is_page


def normalize(href, page_url):
    """Resolve a reference found on page_url; return (url, fs, ref, is_page) or None."""
    href = html.unescape(href.strip())
    if not href or href.startswith(("#", "mailto:", "tel:", "javascript:", "data:", "blob:")):
        return None
    try:
        url = urljoin(page_url, href)
    except ValueError:
        return None
    p = urlsplit(url)
    if p.netloc.lower() not in HOSTS:
        return None
    path = unquote(p.path or "/")
    if BAD_CHARS.search(path):
        return None
    url = f"{BASE}{p.path}" + (f"?{p.query}" if p.query else "")
    fs, ref, is_page = local_path(url)
    return url, fs, ref, is_page


JINA = "https://r.jina.ai/"


class Mirror:
    def __init__(self, out, jobs=4, delay=0.12, resume=True, via_jina=False, fallback=None):
        self.out = out
        self.jobs = jobs
        self.delay = delay
        self.resume = resume
        self.via_jina = via_jina
        self.fallback = fallback
        self.jina_times = collections.deque()
        self.lock = threading.Lock()
        self.seen = set()
        self.pending = queue.Queue()
        self.active = 0
        self.errors = []
        self.notfound = []
        self.saved = 0
        self.skipped = 0
        self.copied = 0
        self.bytes = 0
        self.last_slot = 0.0
        self.headers = {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9,ru;q=0.8"}

    def add(self, url, fs, ref, is_page):
        key = (url.split("?")[0], fs)
        with self.lock:
            if key in self.seen:
                return
            self.seen.add(key)
            self.pending.put((url, fs, ref, is_page))

    def jina_wait(self):
        """Keep under r.jina.ai's 20 requests/minute anonymous quota."""
        while True:
            with self.lock:
                now = time.time()
                while self.jina_times and now - self.jina_times[0] > 60:
                    self.jina_times.popleft()
                if len(self.jina_times) < 18:
                    self.jina_times.append(now)
                    return
                wait = 61 - (now - self.jina_times[0])
            time.sleep(max(wait, 0.5))

    def fetch_jina(self, url):
        """Fetch a page through r.jina.ai, which returns the rendered DOM."""
        for attempt in range(4):
            self.jina_wait()
            req = urllib.request.Request(JINA + url, headers={
                "x-respond-with": "html", "User-Agent": UA,
                "Accept-Language": "en-US,en;q=0.9,ru;q=0.8"})
            try:
                with urllib.request.urlopen(req, timeout=90) as r:
                    body = r.read()
                if not body.lstrip().startswith(b"<"):
                    raise ValueError("jina returned non-html: " + body[:80].decode("utf-8", "replace"))
                return url, "text/html", body
            except urllib.error.HTTPError as exc:
                if exc.code == 429 and attempt < 3:
                    reset = exc.headers.get("x-ratelimit-reset")
                    wait = 20
                    try:
                        wait = max(1, int(reset) / 1000 - time.time() + 1)
                    except (TypeError, ValueError):
                        pass
                    time.sleep(min(wait, 90))
                    continue
                if attempt < 3:
                    time.sleep(4 * (attempt + 1))
                    continue
                raise
            except Exception:  # noqa: BLE001
                if attempt < 3:
                    time.sleep(4 * (attempt + 1))
                    continue
                raise

    def fetch(self, url, page=False):
        if page and self.via_jina:
            return self.fetch_jina(url)
        for attempt in range(3):
            req = urllib.request.Request(url, headers=self.headers)
            try:
                with urllib.request.urlopen(req, timeout=45) as r:
                    return r.geturl(), r.headers.get("Content-Type", ""), r.read()
            except urllib.error.HTTPError as exc:
                if exc.code == 404:
                    raise
                if exc.code in (429, 500, 502, 503, 504) and attempt < 2:
                    wait = min(float(exc.headers.get("Retry-After") or 5), 30)
                    time.sleep(max(wait, 2))
                    continue
                raise
            except Exception:  # noqa: BLE001
                if attempt < 2:
                    time.sleep(3 * (attempt + 1))
                    continue
                raise

    def run(self, roots):
        for u in roots:
            n = normalize(u, BASE + "/")
            if n:
                self.add(*n)
        while True:
            with self.lock:
                if self.pending.empty() and self.active == 0:
                    break
            try:
                item = self.pending.get(timeout=0.3)
            except queue.Empty:
                continue
            with self.lock:
                self.active += 1
            threading.Thread(target=self.worker, args=(item,), daemon=True).start()
            while True:
                with self.lock:
                    active = self.active
                if active < self.jobs:
                    break
                time.sleep(0.02)
        # wait for stragglers
        while True:
            with self.lock:
                if self.active == 0:
                    break
            time.sleep(0.2)

    def throttle(self):
        with self.lock:
            now = time.time()
            wait = self.last_slot + self.delay - now
            self.last_slot = max(self.last_slot + self.delay, now)
        if wait > 0:
            time.sleep(wait)

    def worker(self, item):
        url, fs, ref, is_page = item
        dest = os.path.join(self.out, fs)
        existing = None
        if self.resume and os.path.isfile(dest):
            try:
                if os.path.getsize(dest) > 0:
                    existing = open(dest, "rb").read()
            except OSError:
                existing = None
        if existing is not None:
            try:
                if fs.endswith(".html"):
                    data = self.rewrite_html(existing.decode("utf-8", "replace"), url).encode("utf-8")
                elif fs.endswith(".css"):
                    data = self.rewrite_css(existing.decode("utf-8", "replace"), url).encode("utf-8")
                else:
                    data = existing
                with open(dest, "wb") as fh:
                    fh.write(data)
            finally:
                with self.lock:
                    self.saved += 1
                    self.skipped += 1
                    self.active -= 1
            return
        try:
            self.throttle()
            final, ctype, body = self.fetch(url, is_page)
        except urllib.error.HTTPError as exc:
            if self.copy_fallback(url, fs, is_page):
                with self.lock:
                    self.saved += 1
                    self.active -= 1
                return
            with self.lock:
                (self.notfound if exc.code == 404 else self.errors).append((url, f"HTTP {exc.code}"))
                self.active -= 1
            return
        except Exception as exc:  # noqa: BLE001
            if self.copy_fallback(url, fs, is_page):
                with self.lock:
                    self.saved += 1
                    self.active -= 1
                return
            with self.lock:
                self.errors.append((url, repr(exc)))
                self.active -= 1
            return
        try:
            if "html" in ctype:
                data = self.rewrite_html(body.decode("utf-8", "replace"), final).encode("utf-8")
            elif "css" in ctype:
                data = self.rewrite_css(body.decode("utf-8", "replace"), final).encode("utf-8")
            else:
                data = body
            os.makedirs(os.path.dirname(dest) or self.out, exist_ok=True)
            with open(dest, "wb") as fh:
                fh.write(data)
        finally:
            with self.lock:
                self.saved += 1
                self.bytes += len(body)
                self.active -= 1
                n = self.saved
                left = self.pending.qsize()
            if n % 100 == 0:
                print(f"saved {n} files, queued {left}", flush=True)

    # -- rewriting ---------------------------------------------------------

    def copy_fallback(self, url, fs, is_page):
        """Reuse a file from an earlier snapshot when the live site refuses it."""
        if not self.fallback:
            return False
        src = os.path.join(self.fallback, fs)
        if not os.path.isfile(src) or os.path.getsize(src) == 0:
            return False
        with open(src, "rb") as fh:
            body = fh.read()
        if fs.endswith(".html"):
            body = self.rewrite_html(body.decode("utf-8", "replace"), url).encode("utf-8")
        elif fs.endswith(".css"):
            body = self.rewrite_css(body.decode("utf-8", "replace"), url).encode("utf-8")
        dest = os.path.join(self.out, fs)
        os.makedirs(os.path.dirname(dest) or self.out, exist_ok=True)
        with open(dest, "wb") as fh:
            fh.write(body)
        with self.lock:
            self.copied += 1
        return True

    def ref(self, raw, page_url):
        n = normalize(raw, page_url)
        if not n:
            return None
        self.add(*n)
        return n[2]

    def srcset(self, raw, page_url):
        parts = []
        for item in raw.split(","):
            bits = item.strip().split()
            if not bits:
                continue
            new = self.ref(bits[0], page_url)
            if new:
                bits[0] = new
            parts.append(" ".join(bits))
        return ", ".join(parts)

    def rewrite_css(self, text, base_url):
        def sub(m):
            new = self.ref(m.group(2), base_url)
            return f"url({new})" if new else m.group(0)

        text = CSS_URL.sub(sub, text)

        def subimp(m):
            new = self.ref(m.group(1), base_url)
            return f'@import "{new}"' if new else m.group(0)

        return CSS_IMPORT.sub(subimp, text)

    def rewrite_tag(self, m, page_url):
        name, body = m.group(1), m.group(2)
        lname = name.lower()

        if lname == "meta" and META_RE.search(body):
            cm = CONTENT_RE.search(body)
            if cm:
                raw = cm.group(2) if cm.group(2) is not None else cm.group(3)
                new = self.ref(raw, page_url)
                if new:
                    start, end = cm.span(2) if cm.group(2) is not None else cm.span(3)
                    quoted = '"' if cm.group(2) is not None else "'"
                    body = body[: cm.start()] + f"content={quoted}{new}{quoted}" + body[cm.end():]
        else:
            def subattr(a):
                aname = a.group(1)
                raw = a.group(3) or a.group(4) or a.group(5)
                new = self.ref(raw, page_url)
                if not new:
                    return a.group(0)
                return f'{aname}="{new}"'

            body = ATTR.sub(subattr, body)

        def subsrc(a):
            raw = a.group(2) if a.group(2) is not None else a.group(3)
            return 'srcset="' + self.srcset(raw, page_url) + '"'

        body = SRCSET.sub(subsrc, body)

        def substyle(a):
            raw = a.group(2) if a.group(2) is not None else a.group(3)
            return 'style="' + self.rewrite_css(raw, page_url) + '"'

        body = STYLE_ATTR.sub(substyle, body)
        return f"<{name}{body}>"

    def rewrite_html(self, text, page_url):
        def style_block(m):
            return m.group(1) + self.rewrite_css(m.group(2), page_url) + m.group(3)

        text = STYLE_RE.sub(style_block, text)
        return TAG_RE.sub(lambda m: self.rewrite_tag(m, page_url), text)


def sitemap_urls(base=BASE):
    """Collect page URLs, following <sitemapindex> children once."""
    urls, todo, done = [], [], set()

    def load(url):
        for attempt in range(4):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=45) as r:
                    return r.read().decode("utf-8", "replace")
            except urllib.error.HTTPError as exc:
                if exc.code in (429, 500, 502, 503, 504) and attempt < 3:
                    time.sleep(20 * (attempt + 1))
                    continue
                raise
            except Exception:  # noqa: BLE001
                if attempt < 3:
                    time.sleep(10 * (attempt + 1))
                    continue
                raise

    for name in ("/sitemap.xml", "/sitemap"):
        try:
            body = load(base + name)
        except Exception:  # noqa: BLE001
            continue
        if "<sitemapindex" in body:
            todo.extend(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body))
            break
        if "<urlset" in body:
            urls.extend(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body))
            break
    while todo:
        url = todo.pop(0)
        if url in done:
            continue
        done.add(url)
        try:
            body = load(url)
        except Exception as exc:  # noqa: BLE001
            print(f"sitemap {url}: {exc}")
            continue
        if "<sitemapindex" in body:
            todo.extend(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body))
        else:
            urls.extend(re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", body))
    return urls


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--root", action="append", default=[])
    ap.add_argument("--urls-file", help="text file with one URL per line")
    ap.add_argument("--sitemap", action="store_true")
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--delay", type=float, default=0.12)
    ap.add_argument("--fresh", action="store_true", help="re-fetch files already on disk")
    ap.add_argument("--jina", action="store_true", help="fetch HTML through r.jina.ai (bypasses 429)")
    ap.add_argument("--fallback", help="directory with an earlier snapshot to reuse assets from")
    args = ap.parse_args()
    roots = args.root or [BASE + "/"]
    if args.urls_file:
        with open(args.urls_file, encoding="utf-8") as fh:
            roots += [line.strip() for line in fh if line.strip() and not line.startswith("#")]
    if args.sitemap:
        extra = [u for u in sitemap_urls() if urlsplit(u).netloc.lower() in HOSTS]
        roots += extra
        print(f"roots: {len(roots)}")
    m = Mirror(args.out, jobs=args.jobs, delay=args.delay, resume=not args.fresh,
               via_jina=args.jina, fallback=args.fallback)
    m.run(roots)
    print(f"\nfiles: {m.saved} ({m.skipped} from disk, {m.copied} from fallback), "
          f"size: {m.bytes/1e6:.1f} MB, errors: {len(m.errors)}, 404: {len(m.notfound)}")
    for u, e in m.errors[:40]:
        print("ERR", u, e)
    for u, e in m.notfound[:15]:
        print("404", u)
    return 1 if m.errors else 0


if __name__ == "__main__":
    sys.exit(main())
