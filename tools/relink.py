#!/usr/bin/env python3
"""Rewrite internal references in an already downloaded copy to root-relative paths.

Reuses the mirror's rewriting rules without touching the network: every file is
read, rewritten and written back, so the result does not depend on how the file
was obtained (crawler, fallback snapshot, proxy).
"""
import os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mirror  # noqa: E402


class Passive(mirror.Mirror):
    def __init__(self, out):
        super().__init__(out, resume=True)
        self.queued = []

    def add(self, url, fs, ref, is_page):
        self.queued.append((url, fs))

    def run(self, roots):
        raise NotImplementedError


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else "site"
    m = Passive(root)
    m.out = root
    touched = 0
    for dirpath, _dirs, files in os.walk(root):
        for name in files:
            if not name.endswith((".html", ".css")):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, root).replace(os.sep, "/")
            if rel.endswith(".html") and rel != "404.html":
                url = mirror.BASE + "/" + (rel[: -len("index.html")] if rel.endswith("index.html") else rel)
            else:
                url = mirror.BASE + "/" + rel
            text = open(full, encoding="utf-8", errors="replace").read()
            new = m.rewrite_html(text, url) if name.endswith(".html") else m.rewrite_css(text, url)
            if name.endswith(".html") and not new.lstrip("\ufeff \t\r\n").lower().startswith("<!doctype"):
                new = "<!DOCTYPE html>\n" + new
            if new != text:
                open(full, "w", encoding="utf-8").write(new)
                touched += 1
    print(f"relinked {touched} files under {root}")


if __name__ == "__main__":
    main()
