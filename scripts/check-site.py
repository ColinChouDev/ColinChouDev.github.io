"""Check Hugo's production output without requesting any external URLs."""
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

DOMAIN = "blog.colinchou.top"
BASE = f"https://{DOMAIN}/"
root = Path(sys.argv[1] if len(sys.argv) > 1 else "public").resolve()
errors = set()
anchors = {}
links = set()


def reference(source, value):
    if not value or value.startswith("data:"):
        return
    url = urlsplit(urljoin(BASE + source.relative_to(root).as_posix(), value))
    if url.hostname != DOMAIN:
        return
    target = (root / unquote(url.path).lstrip("/")).resolve()
    if not target.is_relative_to(root):
        errors.add(f"{source.relative_to(root)}: invalid path {value}")
        return
    if target.is_dir():
        target /= "index.html"
    links.add((source, target, unquote(url.fragment)))


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            self.ids.add(values["id"])
        for name in ("href", "src", "data-src", "poster"):
            reference(self.path, values.get(name))
        for name in ("srcset", "data-srcset"):
            candidates = values.get(name) or ""
            if not candidates.startswith("data:"):
                for item in candidates.split(","):
                    if item.strip():
                        reference(self.path, item.split()[0])
        if values.get("property") == "og:image":
            reference(self.path, values.get("content"))


for filename in ("index.html", "sitemap.xml", "index.xml", "CNAME"):
    if not (root / filename).is_file():
        errors.add(f"Missing {filename}")
if (root / "CNAME").is_file() and (root / "CNAME").read_text().strip() != DOMAIN:
    errors.add(f"CNAME must be {DOMAIN}")

for path in root.rglob("*.html"):
    page = Page(path)
    page.feed(path.read_text(encoding="utf-8"))
    page.close()
    anchors[path] = page.ids

for path in root.rglob("*.css"):
    for resource in re.findall(r"""url\(\s*['"]?([^'")\s]+)""", path.read_text(encoding="utf-8")):
        if not resource.startswith("#"):
            reference(path, resource)

for path in root.rglob("*.xml"):
    try:
        doc = ET.parse(path).getroot()
    except ET.ParseError as exc:
        errors.add(f"{path.relative_to(root)}: {exc}")
        continue
    if path.name == "sitemap.xml":
        urls = doc.findall("{*}url/{*}loc")
        if not urls:
            errors.add("Sitemap contains no URLs")
        for loc in urls:
            if not (loc.text or "").startswith(BASE):
                errors.add(f"Unexpected sitemap URL: {loc.text}")
            reference(path, loc.text)
    elif path.name == "index.xml":
        if doc.tag != "rss" or not doc.findtext("channel/title") or not doc.findtext("channel/link"):
            errors.add(f"{path.relative_to(root)}: incomplete RSS channel")
        for link in doc.findall(".//link"):
            reference(path, link.text)

for source, target, fragment in links:
    if not target.is_file():
        errors.add(f"{source.relative_to(root)}: missing {target.relative_to(root)}")
    elif fragment and fragment != "top" and target in anchors and fragment not in anchors[target]:
        errors.add(f"{source.relative_to(root)}: missing {target.relative_to(root)}#{fragment}")

if errors:
    sys.exit("\n".join(sorted(errors)))
print(f"Checked {len(anchors)} HTML pages, {len(links)} local references, XML and CNAME.")
