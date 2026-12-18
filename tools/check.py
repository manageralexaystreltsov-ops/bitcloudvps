#!/usr/bin/env python3
"""Verify that a mirrored copy is self-contained.

Walks every HTML/CSS file under the site root, resolves internal references the
same way the mirror does and reports ones that point at files that are not on
disk. Exit code 1 when anything is missing.
"""
import os, re, sys, html
from urllib.parse import urljoin, urlsplit, unquote, quote

HOSTS = {"bitcloudvps.com", "www.bitcloudvps.com"}
ASSET_EXT = re.compile(r"\.(css|js|mjs|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|eot|"
                       r"mp4|webm|mp3|ogg|pdf|zip|txt|xml|json|webmanifest|wasm)$", re.I)
ATTR = re.compile(r"""\b(src|href|poster|action|data-src)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>"']+))""", re.I)
SRCSET = re.compile(r"""\bsrcset\s*=\s*("([^"]*)"|'([^']*)')""", re.I)
CSS_URL = re.compile(r"""url\(\s*(['"]?)([^'")]+)\1\s*\)""", re.I)
CSS_IMPORT = re.compile(r"""@import\s+(?:url\()?['"]([^'"]+)['"]""", re.I)
SCRIPT = re.compile(r"<script\b.*?</script\s*>", re.I | re.S)
BAD_CHARS = re.compile(r'["<>\\()\s,]')
# Links the live site itself leaves dead: /<lang>/solutions/monero-node/ answers 404 on bitcloudvps.com.
KNOWN_DEAD = {f"/{lang}/solutions/monero-node/" for lang in ("de", "es", "fr", "ru", "uk", "zh")}


def page_url(fs_rel):
    rel = fs_rel.replace(os.sep, "/")
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def resolve(href, base):
    href = html.unescape(href.strip())
    if not href or href.startswith(("#", "mailto:", "tel:", "javascript:", "data:")):
        return None
    url = urljoin("https://bitcloudvps.com" + base, href)
    p = urlsplit(url)
    if p.netloc.lower() not in HOSTS:
        return None
    path = unquote(p.path or "/")
    if BAD_CHARS.search(path):
        return None
    return path + ("?" + p.query if p.query else "")


def to_fs(ref):
    path = unquote(ref.split("?")[0])
    is_asset = (bool(ASSET_EXT.search(path)) or bool(re.search(r"\.html?$", path, re.I))) and not path.endswith("/")
    fs = path.lstrip("/")
    if not is_asset:
        fs = fs.rstrip("/")
        fs = (fs + "/index.html") if fs else "index.html"
    return fs


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "site"
    missing = {}
    leftovers = set()
    with_query = set()
    pages = 0
    for dirpath, _dirs, files in os.walk(root):
        for name in files:
            if not name.endswith((".html", ".css")):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, root)
            is_css = name.endswith(".css")
            base = "/" + rel.replace(os.sep, "/") if is_css else page_url(rel)
            try:
                text = open(full, encoding="utf-8", errors="replace").read()
            except OSError:
                continue
            pages += 1
            refs = []
            if is_css:
                refs += [m.group(2) for m in CSS_URL.finditer(text)]
                refs += [m.group(1) for m in CSS_IMPORT.finditer(text)]
            else:
                body = SCRIPT.sub("", text)
                refs += [m.group(3) or m.group(4) or m.group(5) for m in ATTR.finditer(body)]
                for m in SRCSET.finditer(body):
                    refs += [x.strip().split()[0] for x in (m.group(2) or m.group(3)).split(",") if x.strip()]
                refs += [m.group(2) for m in CSS_URL.finditer(body)]
            for raw in refs:
                if raw.strip().startswith(("https://bitcloudvps.com", "http://bitcloudvps.com", "//bitcloudvps.com")):
                    leftovers.add((rel, raw[:120]))
                ref = resolve(raw, base)
                if ref is None:
                    continue
                if "?" in ref:
                    with_query.add((rel, ref))
                dest = os.path.join(root, to_fs(ref))
                if not os.path.isfile(dest):
                    missing.setdefault(ref, []).append(rel)
    print(f"scanned {pages} html/css files")
    print(f"absolute bitcloudvps refs left in attributes: {len(leftovers)}")
    for rel, raw in list(leftovers)[:10]:
        print("  LEFT", rel, raw)
    print(f"refs with query string: {len(with_query)}")
    for rel, ref in list(with_query)[:10]:
        print("  QUERY", rel, ref)
    hard = {k: v for k, v in missing.items() if k not in KNOWN_DEAD}
    dead = {k: v for k, v in missing.items() if k in KNOWN_DEAD}
    print(f"missing targets: {len(hard)}")
    for ref in sorted(hard):
        srcs = hard[ref]
        print(f"  MISS {ref}  <- {srcs[0]} ({len(srcs)} refs)")
    print(f"known dead upstream links: {len(dead)}")
    for ref in sorted(dead):
        print(f"  DEAD {ref}  <- {dead[ref][0]}")
    return 1 if hard else 0


if __name__ == "__main__":
    sys.exit(main())
