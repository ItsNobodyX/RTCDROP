# RTC DROP

**Drop anything, Skip the cloud.**

Peer-to-peer file, photo, video, link, message and voice note transfer with a rotating 12-digit code.
No account, no upload, no cloud storage.

- Live site: `https://rtcdrop.vercel.app`
- Licence: Apache License 2.0 (see `LICENSE`)
- Owner: Kimi Technologies

---

## Files

```
index.html                 the app (send / receive / chat / voice)
style.css                  design system — extremely light blue, white, black
javascript.js              transfer engine, code rotation, ZIP bundler, chat, voice
about.html                 Company / About Us
contact.html               Company / Contact Us
report-bug.html            Company / Report a Bug
transfer-files.html        Products / Transfer File
mini-chat-voice.html       Products / Mini Chat & Voice
install-app.html           Products / Install App (PWA)
how-it-works.html          Resources / How It Works
faq.html                   Resources / FAQ
connection-guide.html      Resources / Connection Guide
browser-support.html       Resources / Browser Support
changelog.html             Resources / Changelog
privacy.html               Legal / Privacy Policy
terms.html                 Legal / Terms of Service
acceptable-use.html        Legal / Acceptable Use
cookie-notice.html         Legal / Cookie Notice
manifest.webmanifest       PWA manifest
sw.js                      service worker (offline app shell)
sitemap.xml                all 16 URLs
robots.txt                 crawler rules
LICENSE                    Apache License 2.0
NOTICE                     attribution + trademark notice
assets/logo.png            RTC DROP wordmark (60px tall, 2x) — header and footer logo
assets/logo-full.png       master wordmark at full resolution
assets/logo.svg            SVG wrapper around the 512px icon (used as an SVG favicon)
assets/kimi-logo.png       Kimi Technologies "K" mark — company logo
assets/kimi-icon-192.png   Kimi mark, square 192px
assets/favicon.ico         16/32/48/64 multi-size favicon
assets/favicon-16.png      raster favicon
assets/favicon-32.png      raster favicon
assets/apple-touch-icon.png 180x180 iOS icon
assets/icon-192.png        PWA icon
assets/icon-512.png        PWA icon
assets/icon-maskable-512.png  Android maskable icon
assets/og-image.png        1200x630 social card
assets/og-image-small.png  600x315 social card
build_pages.py             regenerates every content page from one shell
build_assets.py            regenerates logo, icons and the social card from the source artwork
build_preview.py           builds index-preview.html (one self-contained file)
```

---

## Run it locally

Service workers and install need a secure context, so use a local server, not `file://`:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Opening `index.html` directly also works for the transfer flow; only install/offline caching needs the server.

## Deploy

Any static host. For Vercel: import the folder, framework preset **Other**, no build command, output directory `.`.

Before publishing, make sure these are right:

1. `sitemap.xml`, `robots.txt` and the canonical/OG URLs all point at `https://rtcdrop.vercel.app`. If you move to a custom domain, replace that string in every `.html` file.
2. `assets/logo.png` is generated from the supplied wordmark; `assets/kimi-logo.png` is the Kimi Technologies mark. Both come from `build_assets.py`, which reads the source PNGs listed at the top of that script.

---

## How the transfer works

1. The sender's browser makes a 12-digit code with `crypto.getRandomValues` and reserves it as a PeerJS peer id (`rtcdrop-v1-<code>`).
2. The receiver types the code; their browser dials that peer id. The PeerJS public broker only exchanges the WebRTC handshake.
3. File bytes move over an encrypted (DTLS) data channel in 64 KB chunks, max 1 MB in flight, acknowledged every 512 KB.
4. The receiver assembles a Blob in memory and offers it for download. Nothing is written to a server.

**Code rotation:** the code is valid for 5 minutes. On expiry the sender reserves a new code; the previous peer stays alive for 60 seconds and answers anyone still holding the old code with `{t:'recode', code}`, so the receiver's app can reconnect by itself.

**ZIP bundling:** more than 10 items in one send are packed into `rtcdrop-bundle.zip` (store method, no compression) in the browser. Links go into `links.txt` inside the ZIP.

---

## Known limits (by design)

- Both people must be online at the same time; the sender's page must stay open.
- One receiver at a time.
- No email copy of the file: there is no backend, database or mail service in this project, so a copy cannot be mailed anywhere.
- The receiver holds the whole file in memory, so a few hundred MB is comfortable, multi-GB is not.
- Signalling depends on the free public PeerJS broker; host your own PeerJS server for production traffic.
- Corporate firewalls and symmetric NATs can block peer-to-peer; no TURN relay is configured.

---

## Regenerate content pages

```bash
python3 build_pages.py     # rewrites every content page
python3 build_assets.py    # rewrites icons, logo PNGs and the social card
python3 build_preview.py   # rewrites index-preview.html
```

Both scripts use only the Python standard library plus `cairosvg` and `Pillow`.
