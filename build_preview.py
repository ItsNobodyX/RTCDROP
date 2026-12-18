#!/usr/bin/env python3
"""Build index-preview.html — one self-contained file with CSS, JS, logo and favicon inlined."""
import base64, os, re, pathlib

HERE = pathlib.Path(os.path.dirname(os.path.abspath(__file__)))
html = (HERE / "index.html").read_text(encoding="utf-8")
css = (HERE / "style.css").read_text(encoding="utf-8")
js = (HERE / "javascript.js").read_text(encoding="utf-8")

b64 = lambda p, mime: f"data:{mime};base64," + base64.b64encode((HERE / p).read_bytes()).decode()
logo_uri = b64("assets/logo.png", "image/png")
kimi_uri = b64("assets/kimi-logo.png", "image/png")
fav_uri = b64("assets/favicon-32.png", "image/png")

html = html.replace('<link rel="stylesheet" href="style.css?v=1.1.0">', "<style>\n" + css + "\n</style>")
html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
html = re.sub(r'\s*<link rel="icon" href="assets/favicon\.ico"[^>]*>', "", html)
html = re.sub(r'\s*<link rel="icon" type="image/png"[^>]*>', "", html)
html = re.sub(r'\s*<link rel="apple-touch-icon"[^>]*>', "", html)
html = html.replace("</title>", '</title>\n<link rel="icon" href="' + fav_uri + '">')

html = html.replace('src="assets/logo.png"', 'src="' + logo_uri + '"')
html = html.replace('src="assets/kimi-logo.png"', 'src="' + kimi_uri + '"')
peerjs = (HERE / "vendor/peerjs.min.js").read_text(encoding="utf-8")
if "</script" in peerjs.lower():
    peerjs = peerjs.replace("</script", "<\\/script")

html = html.replace('<script src="vendor/peerjs.min.js" defer></script>',
                    "<script>\n" + peerjs + "\n</script>")
html = re.sub(r'<script src="javascript\.js\?v=[\d.]+" defer></script>',
              lambda m: "<script>\n" + js + "\n</script>", html)

html = html.replace("<title>RTC DROP — Drop anything, Skip the cloud</title>",
                    "<title>RTC DROP — preview</title>")
html = html.replace('<meta name="robots" content="index, follow, max-image-preview:large">',
                    '<meta name="robots" content="noindex, nofollow">\n'
                    '<!-- Single-file preview: CSS, JS, logo, Kimi mark and favicon are inlined. Open it directly, no server needed. -->')

(HERE / "index-preview.html").write_text(html, encoding="utf-8")
print("index-preview.html", len(html), "bytes")
