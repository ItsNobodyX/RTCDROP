<div align="center">

<img src="assets/logo.png" alt="RTC DROP" width="420">

### Drop anything, Skip the cloud

Send files, photos, videos, links, messages and voice notes device to device with a rotating 12 digit code. No account, no upload, no cloud storage.

<br>

[![Licence](https://img.shields.io/badge/licence-Apache%202.0-08090B?style=flat-square)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-installable-1E7BE0?style=flat-square)](#install-as-an-app)
[![Peer to peer](https://img.shields.io/badge/transfer-peer--to--peer-1E7BE0?style=flat-square)](#how-a-transfer-works)
[![Dependencies](https://img.shields.io/badge/runtime%20dependencies-1%20(PeerJS)-08090B?style=flat-square)](vendor/peerjs.min.js)
[![Vanilla JS](https://img.shields.io/badge/built%20with-vanilla%20JS-08090B?style=flat-square)](#tech-stack)
[![Stars](https://img.shields.io/github/stars/ItsNobodyX/RTCDROP?style=flat-square&color=08090B)](https://github.com/ItsNobodyX/RTCDROP/stargazers)

[Live app](https://rtcdrop.vercel.app) · [How it works](https://rtcdrop.vercel.app/how-it-works.html) · [FAQ](https://rtcdrop.vercel.app/faq.html) · [Report a bug](https://github.com/ItsNobodyX/RTCDROP/issues)

</div>

---

## Contents

- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [Features](#features)
- [Quick start](#quick-start)
- [How a transfer works](#how-a-transfer-works)
- [Project structure](#project-structure)
- [Tech stack](#tech-stack)
- [Install as an app](#install-as-an-app)
- [Privacy model](#privacy-model)
- [Known limits](#known-limits)
- [Contributing](#contributing)
- [Star the project](#star-the-project)
- [Author](#author)
- [Licence](#licence)

---

## What it does

RTC DROP exists for one stubborn reason: handing a file to another person should be simple, for everyone, at every age.

The usual route is backwards. You upload your file to somebody else's server, copy a link, and the file sits there afterwards. RTC DROP removes the warehouse. Bytes travel straight from your browser to theirs over an encrypted WebRTC data channel, and a 12 digit code is the only thing joining the two ends.

There is no backend. No database, no object storage, no analytics, no sign up. The page you load is the entire product.

## Screenshots

<div align="center">

**Desktop**

<img src="assets/screenshot.png" alt="RTC DROP home screen with hero, send and receive tabs and the file drop zone" width="820">

**Mobile**

<img src="assets/screenshot-mobile.png" alt="RTC DROP on a phone" width="300">

**Install page, the one place the install button lives**

<img src="assets/screenshot-install.png" alt="RTC DROP install page" width="820">

</div>

## Features

| | |
| --- | --- |
| **12 digit code** | Every code is drawn with `crypto.getRandomValues`, so a trillion combinations and no guessable pattern. |
| **5 minute rotation** | The code expires on a timer and a fresh one is reserved. A receiver still holding the previous code is handed the new one automatically for 60 seconds. |
| **True peer to peer** | File bytes cross a WebRTC data channel encrypted with DTLS. No server relays the payload. |
| **Anything you can send** | Files of any type, photos, videos, audio, documents, links, a plain message or a voice note. |
| **Mini chat and voice** | Send a note with your files, or record a voice message with MediaRecorder. Both travel on the same connection. |
| **10+ items, one ZIP** | More than ten items in one send are packed into `rtcdrop-bundle.zip` in the browser, with links written into `links.txt`. |
| **Nothing stored** | The item lives in browser memory on the two devices and nowhere else. |
| **Installable PWA** | A service worker caches the shell, so repeat launches are instant and the app opens offline. |
| **Motion with restraint** | Hero entrance, scroll reveals, staggered code digits, progress shimmer and a drawn tick, all disabled under `prefers-reduced-motion`. |
| **Accessible** | Real buttons and labels, `aria-selected` tabs, `aria-live` status messages, visible focus rings, a keyboard operable drop zone. |
| **Zero build step** | No bundler, no framework, no compilation. Open the file and it runs. |

## Quick start

Nothing to install, nothing to build.

```bash
git clone https://github.com/ItsNobodyX/RTCDROP.git
cd RTCDROP
python3 -m http.server 8080
# open http://localhost:8080
```

Opening `index.html` directly also works for the transfer flow. A local server is only needed for install and offline caching, because service workers require a secure context.

**Host it anywhere static:** Vercel, Netlify, Cloudflare Pages, GitHub Pages, S3 or a plain web server. No server side code, no environment variables, no configuration.

## How a transfer works

```
      SENDER                                          RECEIVER
        |                                                |
        |  1. reserves peer id  rtcdrop-v1-482913705126  |
        |     (the 12 digit code is the address)         |
        |                                                |
        |  2. shows the code  ---- call or message ----> | types it in
        |                                                |
        |  <---------  3. WebRTC handshake  -----------> | dials the id
        |             via the PeerJS signalling broker   |
        |                                                |
        |  =========  4. DTLS data channel  ==========>  |
        |      hello -> accept -> start -> chunks -> end |
        |      <---------------- ack -------------------- |
        |      ... repeated for every item ...           |
        |      sent -> done                              |
```

Files are sliced into 64 KB chunks. The sender keeps at most 1 MB in flight and waits for cumulative acknowledgements, which the receiver sends every 512 KB. That leaves real margin against the window, keeps memory flat and stops a fast sender from burying a slow link.

| Message | Direction | Purpose |
| --- | --- | --- |
| `{t:'hello'}` | sender to receiver | Message, item list, total bytes |
| `{t:'accept'}` | receiver to sender | Ready, start sending |
| `{t:'start'}` | sender to receiver | One item begins |
| `ArrayBuffer` | sender to receiver | One 64 KB chunk |
| `{t:'ack'}` | receiver to sender | Bytes received so far |
| `{t:'end'}` | sender to receiver | That item is complete |
| `{t:'sent'}` | sender to receiver | Everything sent |
| `{t:'done'}` | receiver to sender | Receiver has it |
| `{t:'chat'}` | both ways | Mini chat message |
| `{t:'recode'}` | sender to receiver | The code rotated, here is the new one |

## Project structure

```
RTCDROP/
├── index.html                  the app: send, receive, chat, voice
├── style.css                   design system, light blue, white and black
├── javascript.js               transfer engine, code rotation, ZIP bundler, chat
├── vendor/peerjs.min.js        PeerJS 1.5.4, served from the project, no CDN
├── about.html                  Company / About Us
├── contact.html                Company / Contact Us
├── report-bug.html             Company / Report a Bug
├── transfer-files.html         Products / Transfer File
├── mini-chat-voice.html        Products / Mini Chat and Voice
├── install-app.html            Products / Install App, the only install button
├── how-it-works.html           Resources / How It Works
├── faq.html                    Resources / FAQ
├── connection-guide.html       Resources / Connection Guide
├── browser-support.html        Resources / Browser Support
├── changelog.html              Resources / Changelog
├── privacy.html                Legal / Privacy Policy
├── terms.html                  Legal / Terms of Service
├── acceptable-use.html         Legal / Acceptable Use
├── cookie-notice.html          Legal / Cookie Notice
├── manifest.webmanifest        PWA manifest
├── sw.js                       service worker, offline app shell
├── sitemap.xml                 all 16 URLs
├── robots.txt                  crawler rules
├── LICENSE                     Apache License 2.0
├── NOTICE                      attribution and trademark notice
├── assets/
│   ├── logo.png                wordmark used in the header and footer
│   ├── logo-full.png           master wordmark
│   ├── kimi-logo.png           Kimi Technologies mark
│   ├── favicon.ico             multi size favicon
│   ├── icon-192.png            PWA icon
│   ├── icon-512.png            PWA icon
│   ├── icon-maskable-512.png   Android maskable icon
│   ├── apple-touch-icon.png    iOS icon
│   ├── og-image.png            1200x630 social card
│   └── screenshot*.png         README screenshots
├── build_assets.py             regenerates the logo, icons and social card
├── build_pages.py              regenerates every content page
└── build_preview.py            builds index-preview.html, one self contained file
```

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Markup, styles, logic | Hand written HTML, CSS and vanilla JavaScript | No framework to load, nothing to compile |
| Transport | WebRTC data channels | Native, encrypted, peer to peer, no relay |
| Signalling | PeerJS 1.5.4, MIT, vendored in `vendor/` | Handles the handshake without a custom server, and loads from the project instead of a CDN |
| Icons and artwork | Inline SVG | Crisp at any size, no external requests |
| Offline | Service worker and web app manifest | Installable, instant repeat loads |
| Fonts | System UI stack | No font download, no layout shift |

## Install as an app

The install button lives in exactly one place: the [Install App page](install-app.html). The header of the site does not carry one.

| Platform | How |
| --- | --- |
| Chrome, Edge, Samsung Internet | Use the install button on the Install App page, or the install icon in the address bar |
| Safari on iOS and iPadOS | Share, then **Add to Home Screen** |
| Firefox desktop | Installs as a bookmark style app |

## Privacy model

- File bytes cross an encrypted DTLS channel between the two browsers. No third party carries the payload.
- Nothing is written to a server, a database or a CDN, because no such storage exists in this project.
- The signalling broker sees connection metadata: IP addresses, timestamps and the peer id, which is the code. It never sees your file bytes.
- The 12 digit code is an address, not a password. Anyone holding it while a transfer is live can collect the item, so share it the way you would share a door key.
- There is no email copy of a file. Without a backend there is nowhere to send it from.

## Known limits

- Both people must be online at the same time, and the sender's page must stay open.
- One receiver at a time.
- The receiver holds the whole file in memory, so a few hundred megabytes is comfortable and multi gigabytes is not.
- Corporate firewalls and symmetric NATs can block peer to peer. No TURN relay is configured, because a relay means the bytes pass through a server.
- Signalling depends on the public PeerJS broker. For heavy traffic, run your own PeerJS server and point `javascript.js` at it.

## Contributing

Bug reports and pull requests are welcome.

```bash
# 1. fork the repository, then
git clone https://github.com/<your-user>/RTCDROP.git
cd RTCDROP
git checkout -b fix/short-description

# 2. make your change, then check it
node --check javascript.js
python3 -m http.server 8080

# 3. commit and open a pull request
git commit -m "Fix: short description"
git push origin fix/short-description
```

Please keep the project's constraints intact:

- one self contained page, no build step, no framework
- no runtime dependency beyond the vendored PeerJS
- no analytics, no tracking, no third party requests at runtime
- copy in English, no em dashes in the interface

Every content page is generated by `build_pages.py`, so edit that script rather than the generated HTML. Icons and the social card come from `build_assets.py`.

## Star the project

If RTC DROP saved you a upload, a sign up or a wait, a star helps other people find it.

[![Star RTC DROP](https://img.shields.io/github/stars/ItsNobodyX/RTCDROP?style=for-the-badge&color=08090B&label=%E2%98%85%20Star%20RTC%20DROP)](https://github.com/ItsNobodyX/RTCDROP/stargazers)

## Author

**Nikhil Kumar**, Kimi Technologies

[![GitHub](https://img.shields.io/badge/GitHub-ItsNobodyX-08090B?style=flat-square&logo=github&logoColor=white)](https://github.com/ItsNobodyX)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-nikhilkumar--sh-1E7BE0?style=flat-square&logo=linkedin&logoColor=white)](https://linkedin.com/in/nikhilkumar-sh)
[![Email](https://img.shields.io/badge/Email-connect.kimitech%40gmail.com-08090B?style=flat-square&logo=gmail&logoColor=white)](mailto:connect.kimitech@gmail.com)

## Licence

RTC DROP is released under the **Apache License 2.0**. You may use, modify and distribute the code, including commercially, provided the licence and NOTICE are kept.

The name RTC DROP, the wordmark and the artwork are brand identity and are not granted by the licence. See Section 6 of the Apache License and the `NOTICE` file.

RTC DROP is built with [PeerJS](https://peerjs.com), distributed under the MIT Licence. All other code, iconography and copy are original.

<div align="center">
  <sub>Drop anything, Skip the cloud.</sub>
</div>
