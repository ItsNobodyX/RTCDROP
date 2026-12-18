#!/usr/bin/env python3
"""Generate every RTC DROP content page from one shared shell. All copy in English."""
import html, os

SITE = "https://rtcdrop.vercel.app"
VERSION = "1.1.0"
OUT = os.path.dirname(os.path.abspath(__file__))

GITHUB_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.73.5.5 5.73.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-1.93c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .3.2.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5z"/></svg>'
LINKEDIN_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.55V9h3.57v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z"/></svg>'
MAIL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>'
KIMI_URL = "https://www.linkedin.com/company/kimi-technologies"

def footer():
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="brand" href="index.html" aria-label="RTC DROP home">
          <img src="assets/logo.png" alt="RTC DROP" width="190" height="24">
        </a>
        <p>Drop anything, Skip the cloud. Peer-to-peer transfer, 12-digit code, zero cloud storage.</p>
        <a class="company-mark" href="{KIMI_URL}" target="_blank" rel="noopener">
          <img src="assets/kimi-logo.png" alt="Kimi Technologies" width="22" height="19">
          <span>A Kimi Technologies product</span>
        </a>
      </div>
      <div class="footer-col">
        <h4>Products</h4>
        <ul>
          <li><a href="transfer-files.html">Transfer File</a></li>
          <li><a href="mini-chat-voice.html">Mini Chat &amp; Voice</a></li>
          <li><a href="install-app.html">Install App (PWA)</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Resources</h4>
        <ul>
          <li><a href="how-it-works.html">How It Works</a></li>
          <li><a href="faq.html">FAQ</a></li>
          <li><a href="connection-guide.html">Connection Guide</a></li>
          <li><a href="browser-support.html">Browser Support</a></li>
          <li><a href="changelog.html">Changelog</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Company</h4>
        <ul>
          <li><a href="about.html">About Us</a></li>
          <li><a href="contact.html">Contact Us</a></li>
          <li><a href="report-bug.html">Report a Bug / Issue</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <ul>
          <li><a href="privacy.html">Privacy Policy</a></li>
          <li><a href="terms.html">Terms of Service</a></li>
          <li><a href="acceptable-use.html">Acceptable Use</a></li>
          <li><a href="cookie-notice.html">Cookie Notice</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>&copy; 2026 RTC DROP. All rights reserved.</span>
      <span class="legal-links">
        <a href="privacy.html">Privacy</a>
        <a href="terms.html">Terms</a>
        <a href="cookie-notice.html">Cookies</a>
        <a href="LICENSE" rel="license">Apache 2.0</a>
        <span>v{VERSION}</span>
      </span>
    </div>
  </div>
</footer>'''

def shell(page):
    f = page["file"]
    canonical = f"{SITE}/{'' if f=='index.html' else f}"
    crumb = f'<div class="crumbs"><a href="index.html">Home</a><span>/</span>{html.escape(page["crumb"])}</div>'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(page["title"])}</title>
<meta name="description" content="{html.escape(page["desc"])}">
<meta name="author" content="Kimi Technologies">
<meta name="theme-color" content="#F3F9FF">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="RTC DROP">
<meta property="og:title" content="{html.escape(page["title"])}">
<meta property="og:description" content="{html.escape(page["desc"])}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{SITE}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(page["title"])}">
<meta name="twitter:description" content="{html.escape(page["desc"])}">
<meta name="twitter:image" content="{SITE}/assets/og-image.png">
<link rel="icon" href="assets/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="assets/favicon-32.png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="style.css?v={VERSION}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header" id="siteHeader">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="RTC DROP home">
      <img src="assets/logo.png" alt="RTC DROP" width="220" height="28">
    </a>
    <div class="header-actions">
      <a class="btn btn-sm btn-primary" href="index.html#app">Open app</a>
    </div>
  </div>
</header>
<main id="main">
  <section class="page-head">
    <div class="wrap wrap-narrow">
      {crumb}
      <span class="eyebrow"><span class="dot"></span>{html.escape(page["tag"])}</span>
      <h1>{page["h1"]}</h1>
      <p>{page["lead"]}</p>
    </div>
  </section>
  <section class="prose">
    <div class="wrap wrap-narrow">
{page["body"]}
    </div>
  </section>
</main>
{footer()}
<script src="javascript.js?v={VERSION}" defer></script>
</body>
</html>
'''

PAGES = []
def add(**kw): PAGES.append(kw)

# ------------------------------------------------------------------ Products
add(file="transfer-files.html", crumb="Products / Transfer File", tag="Product",
    title="Transfer File, RTC DROP",
    desc="Send any file device-to-device with a 12-digit code. No upload, no cloud, no account. Up to 10 items per send, more than that becomes one ZIP.",
    h1="Transfer File",
    lead="Move any file from one device to another, no upload, no cloud, no account.",
    body='''<h2>What you can send</h2>
<p>RTC DROP accepts any file type: documents, photos, videos, audio, archives, code, installers. If the browser can read it, RTC DROP can send it. There is no format filter and no size cap, only the receiver's memory limits the size.</p>

<h2>How a transfer runs</h2>
<ol>
  <li>Open the <strong>Send</strong> tab and choose your files, or drop them onto the panel. You can pick several at once.</li>
  <li>Press <strong>Generate 12-digit code</strong>. It takes about a second.</li>
  <li>Give the code to the receiver, read it on a call, paste it in a message, or use the <em>Share code</em> button.</li>
  <li>They type it in and the transfer starts. Both sides see the same progress.</li>
</ol>

<h2>More than ten items</h2>
<p>If you send more than ten files, photos, videos or links in one go, RTC DROP packs them into a single <code>rtcdrop-bundle.zip</code>. The archive is written in store mode, so it builds instantly and never re-compresses photos or videos that are already compressed. Any links you added are written into <code>links.txt</code> inside the archive.</p>

<h2>How large is too large</h2>
<p>There is no hard limit, but the receiver's browser holds the whole file in memory. A few hundred megabytes is comfortable on a modern phone. For multi-gigabyte files a streaming service is the better tool, RTC DROP deliberately never writes the file to disk.</p>

<h2>Speed</h2>
<p>Bytes travel directly between the two peers, so speed depends on your network and on both devices. On the same Wi-Fi you will typically see 5-20 MB/s; over mobile data your upload speed is the ceiling.</p>

<h2>Next</h2>
<p>Open the <a href="index.html#app">app</a> and try it, or read the protocol in detail on the <a href="how-it-works.html">How It Works</a> page.</p>''')

add(file="mini-chat-voice.html", crumb="Products / Mini Chat & Voice", tag="Product",
    title="Mini Chat & Voice Notes, RTC DROP",
    desc="Send a message or a voice note alongside your files. Both travel on the same encrypted peer-to-peer connection, with no separate server.",
    h1="Mini Chat &amp; Voice",
    lead="Add a short note to your files, or tap the mic and record a voice message, all on the same connection.",
    body='''<h2>Messages</h2>
<p>The Send panel has a <strong>Message</strong> field. Whatever you write arrives with the files, and during a transfer both sides can chat live. Chat messages travel on the same WebRTC data channel as the file bytes, so there is no chat server and nothing is stored.</p>

<h2>Voice notes</h2>
<p>Press <strong>Record voice note</strong>, allow the microphone, speak, then press <em>Stop recording</em>. The note travels like any other file: the receiver can play it on the page or save it. Recording uses the browser's MediaRecorder in <code>audio/webm</code> (Opus) or <code>audio/mp4</code>, whichever the browser supports.</p>

<div class="note warn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".6" fill="currentColor"/><circle cx="12" cy="12" r="9"/></svg><span>Recording a voice note needs microphone permission. If you declined it, allow the microphone in your browser settings and reload the page.</span></div>

<h2>Message only</h2>
<p>You can generate a code with no files at all, just a message, or just a voice note. The receiver sees a "Message received" screen instead of a download list.</p>

<h2>Privacy</h2>
<p>Chat and voice notes cross a DTLS-encrypted channel and are never written to disk. Close the page and they are gone. That also means there is no history to come back to, that is the point.</p>''')

add(file="install-app.html", crumb="Products / Install App (PWA)", tag="Product",
    title="Install App (PWA), RTC DROP",
    desc="Install RTC DROP to your home screen like an app. Steps for Android, iPhone, Windows, macOS and Linux.",
    h1="Install App (PWA)",
    lead="RTC DROP is a Progressive Web App. Install it here, and it gets a home screen icon and runs full screen.",
    body='''<p class="install-slot">
  <button class="btn btn-primary btn-lg" id="installBtn" type="button">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6V15"/><path d="M7.6 10.6 12 15l4.4-4.4"/><path d="M4 17.5v1.4A2.1 2.1 0 0 0 6.1 21h11.8A2.1 2.1 0 0 0 20 18.9v-1.4"/></svg>
    Install RTC DROP
  </button>
  <span class="install-hint">This is the only place the install button lives. If your browser does not offer it, the steps below work everywhere.</span>
</p>

<h2>Steps by platform</h2>
<table>
  <thead><tr><th>Platform</th><th>How to install</th></tr></thead>
  <tbody>
    <tr><td>Chrome / Edge (desktop)</td><td>Use the install icon in the address bar, or the <strong>Install RTC DROP</strong> button above.</td></tr>
    <tr><td>Android (Chrome, Edge, Samsung Internet)</td><td>Tap the <strong>Install RTC DROP</strong> button above, or open the menu and choose <em>Install app</em> / <em>Add to Home screen</em>.</td></tr>
    <tr><td>iPhone / iPad (Safari)</td><td>Tap the Share button, then <em>Add to Home Screen</em>. iOS has no install prompt API, so this route is manual.</td></tr>
    <tr><td>Firefox (desktop)</td><td>Installs as a bookmark-style app.</td></tr>
  </tbody>
</table>

<h2>Why install it</h2>
<ul>
  <li>A home screen icon, so you never type the URL again.</li>
  <li>The app shell is cached, so repeat launches are instant.</li>
  <li>Full-screen experience without browser chrome.</li>
</ul>

<h2>What works offline</h2>
<p>Offline, only the app shell opens, a transfer still needs a network, because the two devices have to be paired through signalling. See <a href="how-it-works.html">How It Works</a> for the detail.</p>

<h2>No install button?</h2>
<ul>
  <li>The site must be served over <code>https://</code>, service workers do not register on plain <code>http://</code>, apart from localhost.</li>
  <li>If the app is already installed, the browser stops offering the prompt.</li>
  <li>iOS has no install prompt API, use Share → Add to Home Screen.</li>
</ul>''')

# ------------------------------------------------------------------ Resources
add(file="how-it-works.html", crumb="Resources / How It Works", tag="Resources",
    title="How It Works, RTC DROP",
    desc="The full RTC DROP flow: the 12-digit code, PeerJS signalling, the WebRTC data channel, chunking, acknowledgements and code rotation.",
    h1="How It Works",
    lead="The 12-digit code is not a password, it is a peer address. The receiver dials that address and the bytes travel straight from device to device.",
    body='''<h2>The whole flow</h2>
<pre style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;overflow:auto;font-size:.82rem;line-height:1.6">SENDER                                        RECEIVER
  |                                              |
  | 1. reserve peer id: rtcdrop-v1-482913705126  |
  |    (the 12-digit code is the address)        |
  |                                              |
  | 2. shows the code  ---- call / message ----> | types it in
  |                                              |
  | <--------- 3. WebRTC handshake ------------->| dials the id
  |            (PeerJS signalling broker)        |
  |                                              |
  | ========= 4. DTLS data channel ============> |
  |    hello -> accept -> start -> chunks -> end |
  |    <---------------- ack -------------------- |
  |    ... repeated for every item ...           |
  |    sent -> done                              |</pre>

<h2>1. Reserving the code</h2>
<p>The sender's browser draws 12 random digits with <code>crypto.getRandomValues</code> and reserves them as a peer id on the signalling network. If that id is already taken, the app draws a new one, up to six attempts.</p>

<h2>2. Pairing</h2>
<p>The receiver types the same 12 digits and their browser dials that peer id. PeerJS (the public broker at <code>0.peerjs.com</code>) only exchanges the SDP and ICE messages needed for the handshake, file bytes never pass through it.</p>

<h2>3. The transfer protocol</h2>
<p>Files are sliced into 64 KB chunks. The sender keeps at most 1 MB (16 chunks) in flight and waits for cumulative acknowledgements from the receiver, which are sent every 512 KB. That leaves real margin against the window, keeps memory flat and stops a fast sender from burying a slow link.</p>
<table>
  <thead><tr><th>Message</th><th>Direction</th><th>Purpose</th></tr></thead>
  <tbody>
    <tr><td><code>{t:'hello'}</code></td><td>sender → receiver</td><td>Message, item list, total bytes</td></tr>
    <tr><td><code>{t:'accept'}</code></td><td>receiver → sender</td><td>Ready, start sending</td></tr>
    <tr><td><code>{t:'start'}</code></td><td>sender → receiver</td><td>One item begins (name, size, mime)</td></tr>
    <tr><td><code>ArrayBuffer</code></td><td>sender → receiver</td><td>One 64 KB chunk</td></tr>
    <tr><td><code>{t:'ack'}</code></td><td>receiver → sender</td><td>"I have this many bytes"</td></tr>
    <tr><td><code>{t:'end'}</code></td><td>sender → receiver</td><td>That item is complete</td></tr>
    <tr><td><code>{t:'sent'}</code></td><td>sender → receiver</td><td>Everything has been sent</td></tr>
    <tr><td><code>{t:'done'}</code></td><td>receiver → sender</td><td>The receiver has it</td></tr>
    <tr><td><code>{t:'chat'}</code></td><td>both ways</td><td>Mini chat message</td></tr>
    <tr><td><code>{t:'recode'}</code></td><td>sender → receiver</td><td>The code rotated; here is the new one</td></tr>
  </tbody>
</table>

<h2>4. Code rotation</h2>
<p>A code is valid for five minutes. When the timer runs out, and no transfer is in progress, in which case rotation is postponed by 30 seconds, the sender reserves a fresh code. The previous peer stays alive for 60 seconds: anyone arriving with the old code is handed the new one and the connection closes. The receiver's app takes that code and reconnects on its own.</p>

<h2>5. What the receiver keeps</h2>
<p>The receiver joins the chunks in memory, builds a Blob and offers a download link. That Blob lives in page memory and disappears when the page closes. Nothing is written to disk automatically.</p>

<h2>Can the file be emailed to me?</h2>
<p>No. RTC DROP has no backend, database or mail service, so there is nowhere for a copy to be sent from. If you need an emailed copy, the receiver has to download the file and send it themselves.</p>''')

add(file="faq.html", crumb="Resources / FAQ", tag="Resources",
    title="FAQ, RTC DROP",
    desc="Common questions about RTC DROP: code expiry, file size, email copies, ZIP bundles, privacy, speed and troubleshooting.",
    h1="Frequently Asked Questions",
    lead="Straight answers to the questions that come up most.",
    body='''<div class="faq">
<details open><summary>How long is a code valid?</summary><div class="a">Five minutes. After that the app draws a new 12-digit code. A receiver arriving with the previous code is handed the new one for 60 seconds, then the old route closes.</div></details>

<details><summary>Can I get a copy of the file by email?</summary><div class="a">No. RTC DROP has no server, database or email service, everything runs between the two browsers. For an emailed copy, the receiver has to download the file and send it themselves.</div></details>

<details><summary>What happens if I send more than ten files?</summary><div class="a">The app packs them into a single <code>rtcdrop-bundle.zip</code>. Links are written into <code>links.txt</code> inside the archive. Ten items or fewer travel one by one as normal.</div></details>

<details><summary>Does my data reach a server?</summary><div class="a">Not the file bytes. The signalling broker sees connection metadata, IP address, timestamp and the peer id, which is your code. The payload is DTLS-encrypted and goes peer to peer.</div></details>

<details><summary>What is the maximum file size?</summary><div class="a">There is no hard limit, but the receiver holds the whole file in memory. A few hundred megabytes works on a modern phone. For very large files a cloud or streaming service is the better tool.</div></details>

<details><summary>Can both people be offline?</summary><div class="a">No. This is a live hand-off, not a mailbox. Both devices must be online and the sender's page must stay open.</div></details>

<details><summary>Can two people receive at the same time?</summary><div class="a">No. One receiver at a time. A second caller is politely closed out.</div></details>

<details><summary>The connection will not form. What now?</summary><div class="a">Read the <a href="connection-guide.html">Connection Guide</a> first. The most common cause is a corporate firewall or a symmetric NAT with no TURN server.</div></details>

<details><summary>What format is a voice note?</summary><div class="a">Whatever the browser supports, <code>audio/webm</code> (Opus) on Chrome and Edge, <code>audio/mp4</code> on Safari. The receiver can play it on the page or save it.</div></details>

<details><summary>Is it free?</summary><div class="a">Yes, completely free and open source under the Apache License 2.0. No ads, no tracking, no paid tier.</div></details>

<details><summary>I typed the wrong code.</summary><div class="a">The app reports that no sender was found for that code. Check the digits, twelve of them, in four groups of three.</div></details>

<details><summary>Where is the source code?</summary><div class="a"><a href="https://github.com/ItsNobodyX/RTCDROP" rel="noopener">github.com/ItsNobodyX/RTCDROP</a>, Apache 2.0.</div></details>
</div>''')

add(file="connection-guide.html", crumb="Resources / Connection Guide", tag="Resources",
    title="Connection Guide, RTC DROP",
    desc="RTC DROP will not connect? Practical steps for firewalls, NAT, VPNs, mobile data and browser settings.",
    h1="Connection Guide",
    lead="When two devices cannot find each other, the cause is almost always the network, not the app.",
    body='''<h2>Check these four things first</h2>
<ol>
  <li>Both devices are online and the sender's page is still open.</li>
  <li>The code is 12 digits and was typed within the last five minutes.</li>
  <li>Both sides use a <a href="browser-support.html">supported browser</a> (Chrome, Edge, Safari 15+, Firefox).</li>
  <li>No VPN or proxy sits in the middle, try again with the VPN off on both ends.</li>
</ol>

<h2>Common causes and fixes</h2>
<table>
  <thead><tr><th>Symptom</th><th>Cause</th><th>What to do</th></tr></thead>
  <tbody>
    <tr><td>"No sender found for that code"</td><td>The code expired, or the sender's page closed</td><td>Ask the sender for a new code</td></tr>
    <tr><td>Connects but the transfer never starts</td><td>A firewall is blocking UDP/DTLS</td><td>Try a different network, such as a mobile hotspot</td></tr>
    <tr><td>Fails on office or campus Wi-Fi</td><td>Symmetric NAT or blocked UDP</td><td>Use mobile data or home Wi-Fi</td></tr>
    <tr><td>Slow or stalling on mobile data</td><td>Carrier-grade NAT, low upload speed</td><td>Switch to Wi-Fi</td></tr>
    <tr><td>"Could not reach the pairing service"</td><td>The signalling broker is blocked or down</td><td>Change network, try again shortly</td></tr>
  </tbody>
</table>

<h2>The networks that work best</h2>
<p>Same Wi-Fi on one router is the most reliable setup. Next best is one device acting as a mobile hotspot. Corporate guest Wi-Fi, campus networks and public Wi-Fi often block UDP.</p>

<h2>About TURN servers</h2>
<p>RTC DROP ships without a TURN relay on purpose: a TURN relay means file bytes pass through a server, which contradicts "no cloud". If you self-host and need a relay you can add your own TURN server to the PeerJS config, but the privacy model changes with it.</p>

<h2>Still stuck?</h2>
<p>Send a <a href="report-bug.html">bug report</a> with three things: your network type (Wi-Fi, mobile data, hotspot), your browser and version, and the exact message shown on screen.</p>''')

add(file="browser-support.html", crumb="Resources / Browser Support", tag="Resources",
    title="Browser Support, RTC DROP",
    desc="Which browsers RTC DROP supports: Chrome, Edge, Safari, Firefox, Samsung Internet, transfer, install and voice notes.",
    h1="Browser Support",
    lead="RTC DROP needs WebRTC data channels, Blob and URL.createObjectURL, all present in every major browser since 2020.",
    body='''<h2>Support table</h2>
<table>
  <thead><tr><th>Browser</th><th>Transfer</th><th>Install (PWA)</th><th>Voice notes</th></tr></thead>
  <tbody>
    <tr><td>Chrome (desktop, Android)</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
    <tr><td>Microsoft Edge</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
    <tr><td>Safari 15+ (macOS, iOS)</td><td>Yes</td><td>Add to Home Screen</td><td>Yes (audio/mp4)</td></tr>
    <tr><td>Firefox (desktop)</td><td>Yes</td><td>Bookmark-style app</td><td>Yes</td></tr>
    <tr><td>Firefox (Android)</td><td>Yes</td><td>Limited</td><td>Yes</td></tr>
    <tr><td>Samsung Internet</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
    <tr><td>Opera / Opera GX</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
    <tr><td>Internet Explorer</td><td>No</td><td>No</td><td>No</td></tr>
  </tbody>
</table>

<h2>Required web APIs</h2>
<ul>
  <li><code>RTCPeerConnection</code> with data channels, for the transfer</li>
  <li><code>Blob</code> and <code>URL.createObjectURL</code>, for the receiver's copy</li>
  <li><code>crypto.getRandomValues</code>, for the 12-digit code</li>
  <li><code>MediaRecorder</code> and <code>getUserMedia</code>, for voice notes (optional)</li>
  <li><code>Service Worker</code>, for install and the offline shell (optional)</li>
</ul>

<h2>Older devices</h2>
<p>Android phones from before 2019 and iPhones on iOS 14 can still transfer, but install and voice notes may misbehave. Safari before 15 had incomplete data channel support, update it.</p>''')

add(file="changelog.html", crumb="Resources / Changelog", tag="Resources",
    title="Changelog, RTC DROP",
    desc="RTC DROP release history, starting with 1.0.0.",
    h1="Changelog",
    lead="What changed in every release.",
    body='''<h2>1.1.0, 18 December 2026</h2>
<ul>
  <li>New brand artwork: the RTC DROP wordmark is now the header logo, favicon and PWA icon.</li>
  <li>Kimi Technologies "K" mark added as the company logo and linked to the company page.</li>
  <li>Motion pass across the whole site: hero entrance, scroll reveals, staggered code digits, button light sweep, progress shimmer, chat pop-in, animated tick.</li>
  <li>Every line of copy is now English.</li>
  <li>Copyright line simplified.</li>
  <li>Single-file preview build added for local checking.</li>
</ul>

<h2>1.0.0, 18 December 2026</h2>
<ul>
  <li>First public release, rebuilt from the BeeLink codebase.</li>
  <li>New name and brand: <strong>RTC DROP</strong>, tagline <em>Drop anything, Skip the cloud</em>.</li>
  <li>12-digit code instead of 6, drawn with <code>crypto.getRandomValues</code>.</li>
  <li>The code rotates every 5 minutes; a receiver holding the previous code is handed the new one automatically.</li>
  <li>Mini chat and voice notes on the same connection.</li>
  <li>Automatic ZIP bundle when more than 10 items are sent.</li>
  <li>Scheme allowlist for shared links, <code>http</code> and <code>https</code> only.</li>
  <li>Acknowledgement interval set to 512 KB, giving real margin against the 1 MB window.</li>
  <li>Receiver memory fix: chunks are freed as soon as the Blob is built.</li>
  <li>New design system: extremely light blue, white and black.</li>
  <li>Quick links moved into the footer, Products, Resources, Company, Legal.</li>
  <li>Licence changed from MIT to the Apache License 2.0.</li>
  <li>sitemap.xml, robots.txt, PWA manifest and offline shell.</li>
</ul>

<h2>Roadmap</h2>
<ul>
  <li>Multiple receivers on one code.</li>
  <li>Resume an interrupted transfer.</li>
  <li>Optional TURN relay for self-hosted deployments.</li>
</ul>''')

# ------------------------------------------------------------------ Company
add(file="about.html", crumb="Company / About Us", tag="Company",
    title="About Us, RTC DROP by Kimi Technologies",
    desc="RTC DROP is built on one idea: hand a file over without a cloud in between. Peer to peer transfer with a 12 digit code.",
    h1="About Us",
    lead="RTC DROP exists for one stubborn reason: handing a file to another person should be simple, for everyone, at every age.",
    body='''<h2>Why RTC DROP exists</h2>
<p>The normal way to send a file is backwards. You put the file on someone else's server, send a link, and the file sits there afterwards, possibly forever. There was a warehouse in the middle where none was needed.</p>
<p>RTC DROP removes the warehouse. Bytes travel straight from your device to the other person's, over an encrypted WebRTC channel. A server does one job only: introducing the two browsers to each other, with a 12-digit code as the introduction.</p>

<h2>What the product holds to</h2>
<ul>
  <li><strong>No storage.</strong> A copy that never exists cannot leak.</li>
  <li><strong>No accounts.</strong> No email, password or sign-up code.</li>
  <li><strong>No tracking.</strong> No analytics script, ad pixel or fingerprinting.</li>
  <li><strong>Open source.</strong> Apache 2.0, so you can read it, audit it and self-host it.</li>
  <li><strong>Plain interface.</strong> Large targets, clear language, mobile first.</li>
  <li><strong>Honest limits.</strong> Both people must be online, and the page says so.</li>
</ul>

<h2>Built by</h2>
<p>RTC DROP is designed and built by <strong>Nikhil Kumar</strong>. Design, code and copy are all in-house.</p>
<p>GitHub, LinkedIn and email are on the <a href="contact.html">contact page</a>.</p>''')

add(file="contact.html", crumb="Company / Contact Us", tag="Company",
    title="Contact Us, RTC DROP",
    desc="Reach RTC DROP and Kimi Technologies: GitHub, LinkedIn, email and bug reporting.",
    h1="Contact Us",
    lead="Questions, feedback, bugs or business, pick the channel that fits.",
    body=f'''<h2>Direct channels</h2>
<div class="contact-grid">
  <a class="contact-card" href="mailto:connect.kimitech@gmail.com">
    <span class="ic">{MAIL_ICON}</span>
    <span class="tx"><b>Email</b><span>connect.kimitech@gmail.com</span></span>
  </a>
  <a class="contact-card" href="https://github.com/ItsNobodyX" target="_blank" rel="noopener">
    <span class="ic">{GITHUB_ICON}</span>
    <span class="tx"><b>GitHub, Nikhil Kumar</b><span>github.com/ItsNobodyX</span></span>
  </a>
  <a class="contact-card" href="https://github.com/ItsNobodyX/RTCDROP" target="_blank" rel="noopener">
    <span class="ic">{GITHUB_ICON}</span>
    <span class="tx"><b>GitHub, RTC DROP repository</b><span>github.com/ItsNobodyX/RTCDROP</span></span>
  </a>
  <a class="contact-card" href="https://linkedin.com/in/nikhilkumar-sh" target="_blank" rel="noopener">
    <span class="ic">{LINKEDIN_ICON}</span>
    <span class="tx"><b>LinkedIn, Nikhil Kumar</b><span>linkedin.com/nikhilkumar-sh</span></span>
  </a>
  <a class="contact-card" href="{KIMI_URL}" target="_blank" rel="noopener">
    <span class="ic light"><img src="assets/kimi-logo.png" alt="Kimi Technologies" width="42" height="42"></span>
    <span class="tx"><b>Kimi Technologies</b><span>LinkedIn company page</span></span>
  </a>
</div>

<h2>Which channel for what</h2>
<table>
  <thead><tr><th>Topic</th><th>Where</th></tr></thead>
  <tbody>
    <tr><td>Bug or crash</td><td><a href="report-bug.html">Report a Bug</a>, or open a GitHub issue</td></tr>
    <tr><td>Feature request</td><td>GitHub issues</td></tr>
    <tr><td>Security disclosure</td><td>Email: connect.kimitech@gmail.com, subject "security"</td></tr>
    <tr><td>Business or partnership</td><td>Email</td></tr>
    <tr><td>Legal or takedown</td><td>Email</td></tr>
  </tbody>
</table>

<h2>Response time</h2>
<p>This is a small team. Email usually gets an answer within two to four working days; GitHub issues are a little faster.</p>

<div class="note"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg><span>RTC DROP has no support phone line or live chat, there is no backend behind it. Email and GitHub are the official channels.</span></div>''')

add(file="report-bug.html", crumb="Company / Report a Bug", tag="Company",
    title="Report a Bug or Issue, RTC DROP",
    desc="How to report a bug in RTC DROP: what to include and where to send it.",
    h1="Report a Bug / Issue",
    lead="A good report means a fast fix. Copy the template below and fill it in.",
    body='''<h2>Where to send it</h2>
<ul>
  <li><strong>GitHub issue (preferred):</strong> <a href="https://github.com/ItsNobodyX/RTCDROP/issues" target="_blank" rel="noopener">github.com/ItsNobodyX/RTCDROP/issues</a></li>
  <li><strong>Email:</strong> <a href="mailto:connect.kimitech@gmail.com?subject=RTC%20DROP%20bug">connect.kimitech@gmail.com</a></li>
  <li><strong>Security issues:</strong> email only, please do not open a public issue.</li>
</ul>

<h2>Bug report template</h2>
<pre style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px;overflow:auto;font-size:.82rem;line-height:1.6">What happened:
What you expected:
Steps (1, 2, 3):
Device + OS:
Browser + version:
Network (Wi-Fi / mobile data / hotspot):
Was the code 12 digits:
Exact message on screen:
Console error (if any):</pre>

<h2>Getting the console error</h2>
<ol>
  <li>Desktop: press <code>F12</code>, open the <strong>Console</strong> tab, copy the red lines.</li>
  <li>Android Chrome: <code>chrome://inspect</code> from a desktop.</li>
  <li>iPhone: Settings → Safari → Advanced → Web Inspector, from a Mac.</li>
</ol>

<h2>Please do not send</h2>
<p>No real files, private links or personal data in a bug report. Blur file names in screenshots.</p>''')

# ------------------------------------------------------------------ Legal
add(file="privacy.html", crumb="Legal / Privacy Policy", tag="Legal",
    title="Privacy Policy, RTC DROP",
    desc="RTC DROP privacy policy: what is processed, what is never stored, and your rights.",
    h1="Privacy Policy",
    lead="Last updated 18 December 2026. This policy says what RTC DROP takes, and what it never takes.",
    body='''<h2>1. The short version</h2>
<p>RTC DROP has no account system, no database, no analytics and no ad network. Your files never reach our servers, because there are no servers holding files.</p>

<h2>2. What is processed</h2>
<table>
  <thead><tr><th>Data</th><th>Where</th><th>How long</th></tr></thead>
  <tbody>
    <tr><td>Your files, messages and voice notes</td><td>Only in both devices' memory</td><td>Until the page closes</td></tr>
    <tr><td>The 12-digit code (peer id)</td><td>The signalling broker (public PeerJS server)</td><td>For the duration of the connection</td></tr>
    <tr><td>IP address, timestamp</td><td>The signalling broker</td><td>Per that service's own policy</td></tr>
    <tr><td>App shell files</td><td>Your browser cache</td><td>Until you clear it</td></tr>
  </tbody>
</table>

<h2>3. What we never do</h2>
<ul>
  <li>No file upload, storage or backup.</li>
  <li>No analytics, tracking pixels or fingerprinting.</li>
  <li>No ads, ad networks or data sales.</li>
  <li>No newsletter or marketing email.</li>
</ul>

<h2>4. Third-party services</h2>
<ul>
  <li><strong>PeerJS public broker</strong> (<code>0.peerjs.com</code>), carries the WebRTC handshake. It sees connection metadata, not payload.</li>
  <li><strong>unpkg CDN</strong>, serves the PeerJS library, so your IP reaches unpkg.</li>
  <li><strong>Vercel</strong>, site hosting. Keeps standard server logs (IP, user agent).</li>
</ul>
<p>Each of these has its own privacy policy, outside our control.</p>

<h2>5. Your rights</h2>
<p>Because we do not store personal data, there is nothing to delete. If you have a question, write to <a href="mailto:connect.kimitech@gmail.com">connect.kimitech@gmail.com</a>.</p>

<h2>6. Children</h2>
<p>RTC DROP is not intended for children under 13. We do not knowingly collect data from them.</p>

<h2>7. Changes</h2>
<p>If this policy changes, the date on this page changes. Significant changes get a notice on the site.</p>

<h2>8. Contact</h2>
<p>Kimi Technologies, <a href="mailto:connect.kimitech@gmail.com">connect.kimitech@gmail.com</a>. More options on the <a href="contact.html">contact page</a>.</p>''')

add(file="terms.html", crumb="Legal / Terms of Service", tag="Legal",
    title="Terms of Service, RTC DROP",
    desc="RTC DROP terms: scope of the service, your responsibilities, warranty disclaimer and licence.",
    h1="Terms of Service",
    lead="Last updated 18 December 2026. By using RTC DROP you agree to these terms.",
    body='''<h2>1. The service</h2>
<p>RTC DROP is a browser-based peer-to-peer transfer tool provided by Kimi Technologies ("we", "us"). It is free and open source under the Apache License 2.0.</p>

<h2>2. Your responsibilities</h2>
<ul>
  <li>Share the code only with the person you mean to send to. The code is a key.</li>
  <li>You are responsible for what you send, under copyright, privacy and any other applicable law.</li>
  <li>Follow the <a href="acceptable-use.html">Acceptable Use Policy</a>.</li>
  <li>Do not automate or abuse the service (bulk code scanning, spam, denial of service).</li>
</ul>

<h2>3. Our responsibilities</h2>
<p>We keep the service up, but we promise no specific uptime. Signalling depends on a public PeerJS broker that is not under our control.</p>

<h2>4. No warranty</h2>
<p>The service is provided "as is" and "as available", without express or implied warranty. Transfers can fail because of a network, a browser or a device. Keep a backup of anything important; RTC DROP is not a backup service.</p>

<h2>5. Limitation of liability</h2>
<p>To the extent the law allows, Kimi Technologies is not liable for indirect, incidental or consequential loss, including data loss. Total liability will not exceed zero rupees, because the service is free.</p>

<h2>6. Third parties</h2>
<p>Third-party services such as PeerJS, unpkg and Vercel have their own terms. We are not responsible for their behaviour.</p>

<h2>7. Termination</h2>
<p>We may change or discontinue the service at any time. There are no accounts, so there is nothing to terminate.</p>

<h2>8. Licence</h2>
<p>The source code is under the <a href="LICENSE">Apache License 2.0</a>. For the name, logo and artwork, see Section 6 (Trademarks) of that licence, the brand identity stays reserved.</p>

<h2>9. Governing law</h2>
<p>These terms are governed by the laws of India. Disputes fall under the jurisdiction of Indian courts.</p>

<h2>10. Contact</h2>
<p><a href="mailto:connect.kimitech@gmail.com">connect.kimitech@gmail.com</a></p>''')

add(file="acceptable-use.html", crumb="Legal / Acceptable Use", tag="Legal",
    title="Acceptable Use Policy, RTC DROP",
    desc="What may not be sent through RTC DROP: malware, illegal content, harassment, copyright infringement and code scanning.",
    h1="Acceptable Use Policy",
    lead="RTC DROP is a neutral tool, but there are things it must not be used for.",
    body='''<h2>Not allowed</h2>
<ul>
  <li><strong>Malware</strong>, viruses, ransomware, trojans, spyware, or any code intended to harm another device.</li>
  <li><strong>Illegal content</strong>, anything unlawful in your country or the receiver's.</li>
  <li><strong>Child sexual abuse material</strong>, zero tolerance. Such cases will be reported to law enforcement.</li>
  <li><strong>Intimate images without consent</strong>, sending anyone's private photos or videos without their permission.</li>
  <li><strong>Harassment and threats</strong>, intimidating, blackmailing or targeting a person.</li>
  <li><strong>Copyright infringement</strong>, pirated films, software, books or licensed content without permission.</li>
  <li><strong>Code guessing or scanning</strong>, automating attempts against 12-digit codes to reach other people's files.</li>
  <li><strong>Service abuse</strong>, bulk automated requests, spamming the broker, or denial of service.</li>
</ul>

<h2>Code security is in your hands</h2>
<p>A code is a key. Twelve digits means a trillion combinations, but if you post the code in a public channel, anyone can use it. Give it only to the person you mean to send to, and within the five-minute window.</p>

<h2>Reporting</h2>
<p>If someone has misused the service against you, write to <a href="mailto:connect.kimitech@gmail.com">connect.kimitech@gmail.com</a>. Remember that RTC DROP has no access to your files, so we cannot delete content, we can only act at the policy and code level.</p>

<h2>Consequences</h2>
<p>The service is free and serverless, so "banning" is limited. We can still block contributions on the GitHub repository and take any action the law requires.</p>''')

add(file="cookie-notice.html", crumb="Legal / Cookie Notice", tag="Legal",
    title="Cookie Notice, RTC DROP",
    desc="Does RTC DROP use cookies? Short answer: no tracking or advertising cookies.",
    h1="Cookie Notice",
    lead="Short answer: RTC DROP sets no tracking or advertising cookies.",
    body='''<h2>What we store</h2>
<table>
  <thead><tr><th>Item</th><th>Type</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>App shell files</td><td>Cache Storage (service worker)</td><td>Instant loads, works offline</td></tr>
    <tr><td>PeerJS session</td><td>Memory only</td><td>The signalling connection</td></tr>
    <tr><td>Cookies</td><td>None</td><td>We do not set any</td></tr>
  </tbody>
</table>

<h2>Third-party cookies</h2>
<p>There are no ad networks, analytics or social embeds on the site, so no third-party cookies are set. The PeerJS library loads from the unpkg CDN, which may set its own cookie; that is outside our control.</p>

<h2>How to clear it</h2>
<ul>
  <li>Chrome: Settings → Privacy and security → Clear browsing data → Cached images and files.</li>
  <li>Safari: Settings → Safari → Clear History and Website Data.</li>
  <li>Firefox: Settings → Privacy &amp; Security → Cookies and Site Data → Clear Data.</li>
</ul>

<h2>Questions</h2>
<p><a href="mailto:connect.kimitech@gmail.com">connect.kimitech@gmail.com</a></p>''')

for p in PAGES:
    with open(os.path.join(OUT, p["file"]), "w", encoding="utf-8") as fh:
        fh.write(shell(p))
print(len(PAGES), "pages written")
