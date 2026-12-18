/* ==========================================================================
   RTC DROP, app logic
   Peer-to-peer transfer over WebRTC data channels (PeerJS signalling).
   No backend, no storage, no analytics.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------------- config ---------------- */

  var APP_VERSION   = '1.3.0';
  var PEER_PREFIX   = 'rtcdrop-v1-';
  var CODE_LEN      = 12;
  var CODE_TTL_MS   = 5 * 60 * 1000;   // 12-digit code valid for 5 minutes
  var RETIRE_MS     = 60 * 1000;       // old code answers with the new one for 60s
  var CHUNK_SIZE    = 64 * 1024;
  var WINDOW_BYTES  = 16 * CHUNK_SIZE; // 1 MB in flight
  var ACK_EVERY     = 512 * 1024;      // ack every 512 KB (half the window: real margin)
  var PEER_TIMEOUT  = 15000;
  var ZIP_THRESHOLD = 10;              // more than this many items -> one ZIP

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- utilities ---------------- */

  function fmtBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    var u = ['KB', 'MB', 'GB', 'TB'], i = -1;
    do { n /= 1024; i++; } while (n >= 1024 && i < u.length - 1);
    return (n < 10 ? n.toFixed(1) : Math.round(n)) + ' ' + u[i];
  }

  function fmtClock(ms) {
    if (ms < 0) ms = 0;
    var s = Math.ceil(ms / 1000);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 12 digits from a cryptographic source. */
  function newCode() {
    var out = '';
    var buf = new Uint32Array(CODE_LEN);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(buf);
      for (var i = 0; i < CODE_LEN; i++) out += (buf[i] % 10);
    } else {
      for (var j = 0; j < CODE_LEN; j++) out += Math.floor(Math.random() * 10);
    }
    return out;
  }

  function setStatus(el, text, tone, spinner) {
    if (!el) return;
    el.className = 'status' + (tone ? ' ' + tone : '');
    el.textContent = '';
    if (spinner) {
      var s = document.createElement('span');
      s.className = 'spinner';
      el.appendChild(s);
    }
    if (text) el.appendChild(document.createTextNode(text));
  }

  function peerReady() { return typeof window.Peer === 'function'; }

  /* The library ships inside the project (vendor/peerjs.min.js), so pairing never
     waits on a third-party CDN. If it is still loading when a button is pressed,
     pull it in and carry on. */
  var peerLoading = null;
  function loadPeer() {
    if (peerReady()) return Promise.resolve(true);
    if (peerLoading) return peerLoading;
    peerLoading = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = 'vendor/peerjs.min.js';
      s.onload = function () { resolve(peerReady()); };
      s.onerror = function () { resolve(false); };
      document.head.appendChild(s);
    });
    return peerLoading;
  }
  var PEER_MISSING = 'The pairing library could not load. Check your connection and reload the page.';

  function iconFor(kind, mime) {
    mime = mime || '';
    if (kind === 'link') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 13.7a4.4 4.4 0 0 0 6.2 0l2.2-2.2a4.4 4.4 0 0 0-6.2-6.2l-1.1 1.1"/><path d="M13.7 10.3a4.4 4.4 0 0 0-6.2 0l-2.2 2.2a4.4 4.4 0 0 0 6.2 6.2l1.1-1.1"/></svg>';
    if (kind === 'voice') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>';
    if (kind === 'zip') return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M3.5 7h17"/><path d="M9 3h6"/><path d="M12 7v3"/><path d="M12 13.5v1"/></svg>';
    if (mime.indexOf('image/') === 0) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.6" width="18" height="14.8" rx="3.2"/><circle cx="8.5" cy="9.7" r="1.5"/><path d="M4.3 16.9l4.2-4a1.7 1.7 0 0 1 2.3 0l3.3 3.1 2.1-1.9a1.7 1.7 0 0 1 2.3 0l2.2 2"/></svg>';
    if (mime.indexOf('video/') === 0) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.6" y="5.6" width="13.2" height="12.8" rx="3.2"/><path d="M15.8 11.2l4-2.5a.95.95 0 0 1 1.45.8v5a.95.95 0 0 1-1.45.8l-4-2.5z"/></svg>';
    if (mime.indexOf('audio/') === 0) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.4" cy="17.6" r="2.6"/><circle cx="17.6" cy="15.4" r="2.6"/><path d="M9 17.6V6.4l11-1.9v10.9"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14.6 3H8A2.5 2.5 0 0 0 5.5 5.5v13A2.5 2.5 0 0 0 8 21h8a2.5 2.5 0 0 0 2.5-2.5V6.9z"/><path d="M14.6 3v3.9h3.9"/></svg>';
  }

  /* ---------------- ZIP (store method, no compression) ---------------- */

  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(u8) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function dosTime(d) {
    return {
      time: ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() / 2)) & 0xFFFF,
      date: (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF
    };
  }

  function buildZip(entries) {  // entries: [{name, data:Uint8Array}]
    var enc = new TextEncoder();
    var now = dosTime(new Date());
    var locals = [], centrals = [], offset = 0;

    entries.forEach(function (e) {
      var nameBytes = enc.encode(e.name);
      var size = e.data.length;
      var crc = crc32(e.data);

      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, now.time, true);
      lv.setUint16(12, now.date, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);
      locals.push(lh, e.data);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, now.time, true);
      cv.setUint16(14, now.date, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centrals.push(ch);

      offset += lh.length + size;
    });

    var cdSize = centrals.reduce(function (a, c) { return a + c.length; }, 0);
    var end = new Uint8Array(22);
    var ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);

    return new Blob(locals.concat(centrals, [end]), { type: 'application/zip' });
  }

  /* ======================================================================
     SENDER
     ====================================================================== */

  var S = {
    items: [],          // {kind:'file'|'link', file?, url?, name, size, mime}
    message: '',
    voice: null,        // {blob, name, mime}
    payload: [],        // what actually goes over the wire
    peer: null,
    retired: [],        // [{peer, timer}] old codes answer with the new one
    code: null,
    expiresAt: 0,
    timer: null,
    tick: null,
    conn: null,
    busy: false,
    fileState: null,
    prevAcked: 0,
    totalBytes: 0,
    recorder: null,
    chunks: []
  };

  var el = {
    tabs: $('#tabs'), tabSend: $('#tab-send'), tabRecv: $('#tab-receive'),
    panelSend: $('#panel-send'), panelRecv: $('#panel-receive'),
    dropzone: $('#dropzone'), fileInput: $('#fileInput'),
    linkInput: $('#linkInput'), linkAdd: $('#linkAddBtn'),
    itemsList: $('#itemsList'), itemsNote: $('#itemsNote'), clearAll: $('#clearAllBtn'),
    msgInput: $('#msgInput'),
    voiceBtn: $('#voiceBtn'), voicePreview: $('#voicePreview'), voiceAudio: $('#voiceAudio'),
    voiceRemove: $('#voiceRemoveBtn'), voiceLabel: $('#voiceLabel'),
    makeCode: $('#makeCodeBtn'), sendStatus: $('#sendStatus'),
    codeDigits: $('#codeDigits'), codeCountdown: $('#codeCountdown'), codeStatus: $('#codeStatus'),
    copyCode: $('#copyCodeBtn'), shareCode: $('#shareCodeBtn'), newCode: $('#newCodeBtn'),
    sendBar: $('#sendBar'), sendPct: $('#sendPct'), sendBytes: $('#sendBytes'),
    sendTitle: $('#sendProgTitle'), sendSub: $('#sendProgSub'), sendProgStatus: $('#sendProgStatus'),
    chatLogSend: $('#chatLogSend'), chatFormSend: $('#chatFormSend'), chatInputSend: $('#chatInputSend'),
    cancelSend: $('#cancelSendBtn'),
    doneTitle: $('#doneTitle'), doneSub: $('#doneSub'), sendAgain: $('#sendAgainBtn'),
    sPick: $('#s-pick'), sCode: $('#s-code'), sLive: $('#s-live'), sDone: $('#s-done')
  };

  function showStage(which) {
    var map = { pick: el.sPick, code: el.sCode, live: el.sLive, done: el.sDone };
    Object.keys(map).forEach(function (k) { if (map[k]) map[k].hidden = (k !== which); });
    var chat = $('#sendChat');
    if (chat) chat.hidden = !(which === 'live' || which === 'done');
  }

  /* ---- tabs ---- */

  function showTab(which) {
    var isSend = which === 'send';
    el.tabSend.setAttribute('aria-selected', String(isSend));
    el.tabRecv.setAttribute('aria-selected', String(!isSend));
    el.tabs.setAttribute('data-active', isSend ? 'send' : 'receive');
    el.panelSend.hidden = !isSend;
    el.panelRecv.hidden = isSend;
  }
  if (el.tabSend) el.tabSend.addEventListener('click', function () { showTab('send'); });
  if (el.tabRecv) el.tabRecv.addEventListener('click', function () { showTab('receive'); });

  /* ---- item list ---- */

  function addFiles(fileList) {
    Array.prototype.slice.call(fileList || []).forEach(function (f) {
      S.items.push({
        kind: 'file', file: f, name: f.name || 'file',
        size: f.size, mime: f.type || 'application/octet-stream'
      });
    });
    renderItems();
  }

  function addLink(raw) {
    var url = String(raw || '').trim();
    if (!url) return;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) url = 'https://' + url;
    var ok = false;
    try {
      var u = new URL(url);
      ok = (u.protocol === 'http:' || u.protocol === 'https:') && !!u.hostname;
    } catch (e) { ok = false; }
    if (!ok) {
      setStatus(el.sendStatus, 'Only http:// and https:// links can be sent.', 'bad');
      return;
    }
    S.items.push({ kind: 'link', url: url, name: url, size: 0, mime: '' });
    renderItems();
  }

  function renderItems() {
    if (!el.itemsList) return;
    el.itemsList.innerHTML = '';
    S.items.forEach(function (it, i) {
      var li = document.createElement('li');
      li.className = 'item';
      li.innerHTML =
        '<span class="ic">' + iconFor(it.kind, it.mime) + '</span>' +
        '<span class="meta"><span class="nm">' + esc(it.kind === 'link' ? it.url : it.name) + '</span>' +
        '<span class="sb">' + esc(it.kind === 'link' ? 'Link' : fmtBytes(it.size) + (it.mime ? ' · ' + it.mime : '')) + '</span></span>' +
        '<button class="x" type="button" aria-label="Remove"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      li.querySelector('.x').addEventListener('click', function () {
        S.items.splice(i, 1);
        renderItems();
      });
      el.itemsList.appendChild(li);
    });

    var count = S.items.length;
    var files = S.items.filter(function (x) { return x.kind === 'file'; });
    var total = files.reduce(function (a, f) { return a + f.size; }, 0);

    if (el.itemsNote) {
      if (count === 0) {
        el.itemsNote.hidden = true;
      } else {
        el.itemsNote.hidden = false;
        var txt = count + ' item' + (count > 1 ? 's' : '') + ' · ' + fmtBytes(total);
        if (count > ZIP_THRESHOLD) {
          txt += ', more than 10 items, so these will travel as one ZIP.';
          el.itemsNote.className = 'note warn';
        } else {
          el.itemsNote.className = 'note';
        }
        el.itemsNote.textContent = txt;
      }
    }
    if (el.makeCode) el.makeCode.disabled = !(count > 0 || S.voice || el.msgInput.value.trim());
    if (el.clearAll) el.clearAll.hidden = count === 0;
    if (el.sendStatus) setStatus(el.sendStatus, '');
  }

  if (el.dropzone) {
    el.dropzone.addEventListener('click', function () { el.fileInput.click(); });
    el.dropzone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.fileInput.click(); }
    });
    ['dragenter', 'dragover'].forEach(function (ev) {
      el.dropzone.addEventListener(ev, function (e) { e.preventDefault(); el.dropzone.classList.add('over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      el.dropzone.addEventListener(ev, function (e) { e.preventDefault(); el.dropzone.classList.remove('over'); });
    });
    el.dropzone.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    });
  }
  if (el.fileInput) {
    el.fileInput.addEventListener('change', function () {
      if (el.fileInput.files && el.fileInput.files.length) addFiles(el.fileInput.files);
      el.fileInput.value = '';
    });
  }
  if (el.linkAdd) {
    el.linkAdd.addEventListener('click', function () { addLink(el.linkInput.value); el.linkInput.value = ''; });
    el.linkInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addLink(el.linkInput.value); el.linkInput.value = ''; }
    });
  }
  if (el.clearAll) {
    el.clearAll.addEventListener('click', function () { S.items = []; renderItems(); });
  }
  if (el.msgInput) {
    el.msgInput.addEventListener('input', function () {
      S.message = el.msgInput.value;
      if (el.makeCode) el.makeCode.disabled = !(S.items.length > 0 || S.voice || S.message.trim());
    });
  }

  /* ---- voice note ---- */

  function pickMime() {
    var list = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
    for (var i = 0; i < list.length; i++) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(list[i])) return list[i];
    }
    return '';
  }

  if (el.voiceBtn) {
    el.voiceBtn.addEventListener('click', function () {
      if (S.recorder && S.recorder.state === 'recording') { stopRecording(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus(el.sendStatus, 'Voice recording is not supported in this browser.', 'bad');
        return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        var mime = pickMime();
        var rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
        S.recorder = rec;
        S.chunks = [];
        rec.ondataavailable = function (e) { if (e.data && e.data.size) S.chunks.push(e.data); };
        rec.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          var type = (rec.mimeType || 'audio/webm').split(';')[0];
          var blob = new Blob(S.chunks, { type: type });
          S.chunks = [];
          if (blob.size > 0) {
            S.voice = { blob: blob, name: 'voice-note.' + (type.indexOf('mp4') >= 0 ? 'm4a' : 'webm'), mime: type };
            el.voicePreview.hidden = false;
            el.voiceAudio.src = URL.createObjectURL(blob);
            el.voiceLabel.textContent = 'Voice note ready · ' + fmtBytes(blob.size);
          }
          el.voiceBtn.textContent = 'Record voice note';
          el.voiceBtn.classList.remove('btn-primary');
          el.voiceBtn.classList.add('btn');
          renderItems();
        };
        rec.start();
        el.voiceBtn.textContent = 'Stop recording…';
        el.voiceBtn.classList.add('btn-primary');
        setStatus(el.sendStatus, 'Recording… speak into the mic, then press Stop.', '', true);
      }).catch(function (err) {
        var msg = 'Microphone access was not granted.';
        if (err && err.name === 'NotAllowedError') msg = 'Microphone permission was denied. Allow it in your browser settings.';
        if (err && err.name === 'NotFoundError') msg = 'No microphone was found.';
        setStatus(el.sendStatus, msg, 'bad');
      });
    });
  }

  function stopRecording() {
    if (S.recorder && S.recorder.state === 'recording') S.recorder.stop();
  }

  if (el.voiceRemove) {
    el.voiceRemove.addEventListener('click', function () {
      S.voice = null;
      el.voicePreview.hidden = true;
      el.voiceAudio.removeAttribute('src');
      renderItems();
    });
  }

  /* ---- peer helpers ---- */

  function openPeer(id) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var peer;
      try { peer = new window.Peer(id, { debug: 0 }); }
      catch (e) { reject(e || { type: 'unknown' }); return; }
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        try { peer.destroy(); } catch (e) {}
        reject({ type: 'timeout' });
      }, PEER_TIMEOUT);

      peer.on('open', function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(peer);
      });
      peer.on('error', function (err) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { peer.destroy(); } catch (e) {}
        reject(err || { type: 'unknown' });
      });
    });
  }

  function reserveCode(attempt) {
    attempt = attempt || 0;
    var code = newCode();
    return openPeer(PEER_PREFIX + code).then(function (peer) {
      return { peer: peer, code: code };
    }).catch(function (err) {
      if (attempt < 6 && err && err.type === 'unavailable-id') return reserveCode(attempt + 1);
      throw err;
    });
  }

  /* ---- code display + rotation ---- */

  function renderCode(code) {
    if (!el.codeDigits) return;
    el.codeDigits.innerHTML = '';
    var groups = [];
    for (var g = 0; g < 4; g++) groups.push(code.slice(g * 3, g * 3 + 3));
    var n = 0;
    groups.forEach(function (grp) {
      var box = document.createElement('span');
      box.className = 'grp';
      grp.split('').forEach(function (d) {
        var b = document.createElement('b');
        b.textContent = d;
        b.style.animationDelay = (n++ * 32) + 'ms';
        box.appendChild(b);
      });
      el.codeDigits.appendChild(box);
    });
  }

  function startCountdown() {
    clearInterval(el.__tick);
    S.expiresAt = Date.now() + CODE_TTL_MS;
    var tick = function () {
      var left = S.expiresAt - Date.now();
      if (el.codeCountdown) {
        el.codeCountdown.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/></svg>' +
          '<span>Code valid: ' + fmtClock(left) + '</span>';
        el.codeCountdown.classList.toggle('soon', left <= 60000);
      }
      if (left <= 0) {
        clearInterval(el.__tick);
        rotateCode();
      }
    };
    tick();
    el.__tick = setInterval(tick, 1000);
  }

  function retireOldPeer(peer, newCodeValue) {
    var entry = { peer: peer, timer: null };
    peer.on('connection', function (conn) {
      // Anyone still holding the previous code gets the fresh one, then we close.
      try {
        conn.on('open', function () {
          try { conn.send({ t: 'recode', code: newCodeValue }); } catch (e) {}
          setTimeout(function () { try { conn.close(); } catch (e) {} }, 300);
        });
      } catch (e) {}
    });
    entry.timer = setTimeout(function () {
      try { peer.destroy(); } catch (e) {}
      S.retired = S.retired.filter(function (x) { return x !== entry; });
    }, RETIRE_MS);
    S.retired.push(entry);
  }

  function rotateCode() {
    if (S.busy || (S.conn && S.conn.open)) {
      // Never pull the code out from under a live transfer, so try again in 30s.
      S.expiresAt = Date.now() + 30000;
      startCountdown();
      return;
    }
    setStatus(el.codeStatus, 'Creating a new code…', '', true);
    reserveCode().then(function (res) {
      var old = S.peer;
      S.peer = res.peer;
      S.code = res.code;
      renderCode(res.code);
      startCountdown();
      attachSenderPeer(res.peer);
      if (old) retireOldPeer(old, res.code);
      setStatus(el.codeStatus, 'The code has changed. Share the new one. Anyone still holding the previous code is handed the new one automatically for the next 60 seconds.', 'good');
    }).catch(function () {
      setStatus(el.codeStatus, 'Could not create a new code. Press "New code".', 'bad');
      S.expiresAt = Date.now() + 20000;
      startCountdown();
    });
  }

  function attachSenderPeer(peer) {
    peer.on('connection', function (conn) {
      if (S.conn && S.conn.open) {
        try { conn.close(); } catch (e) {}
        return;
      }
      S.conn = conn;
      conn.on('open', function () {
        setStatus(el.sendProgStatus, 'Receiver connected. Sending…', '', true);
        S.busy = true;
        showStage('live');
        if (el.sendTitle) el.sendTitle.textContent = 'Sending…';
        runTransfer();
      });
      conn.on('data', onSenderData);
      conn.on('close', function () {
        if (S.finished) return;
        setStatus(el.sendProgStatus, 'The receiver disconnected before the transfer finished.', 'bad');
        S.busy = false;
      });
      conn.on('error', function () {
        setStatus(el.sendProgStatus, 'The connection failed. Please try again.', 'bad');
        S.busy = false;
      });
    });
    peer.on('disconnected', function () { try { peer.reconnect(); } catch (e) {} });
  }

  /* ---- build payload ---- */

  function readBlob(blob) {
    if (blob.arrayBuffer) return blob.arrayBuffer();
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(fr.error); };
      fr.readAsArrayBuffer(blob);
    });
  }

  function buildPayload() {
    var files = S.items.filter(function (x) { return x.kind === 'file'; });
    var links = S.items.filter(function (x) { return x.kind === 'link'; });
    var out = [];

    if (S.voice) {
      out.push({ kind: 'voice', name: S.voice.name, size: S.voice.blob.size, mime: S.voice.mime, blob: S.voice.blob });
    }

    if (files.length > ZIP_THRESHOLD) {
      // More than 10 items: bundle everything into one ZIP.
      var entries = files.map(function (f, i) {
        return readBlob(f.file).then(function (buf) {
          var name = f.name || ('file-' + (i + 1));
          return { name: name, data: new Uint8Array(buf) };
        });
      });
      if (links.length) {
        var txt = links.map(function (l) { return l.url; }).join('\n') + '\n';
        entries.push(Promise.resolve({ name: 'links.txt', data: new TextEncoder().encode(txt) }));
      }
      return Promise.all(entries).then(function (list) {
        var blob = buildZip(list);
        return out.concat([{ kind: 'zip', name: 'rtcdrop-bundle.zip', size: blob.size, mime: 'application/zip', blob: blob }]);
      });
    }

    files.forEach(function (f) {
      out.push({ kind: 'file', name: f.name, size: f.size, mime: f.mime, blob: f.file });
    });
    return Promise.resolve(out);
  }

  /* ---- transfer ---- */

  function totalOf(payload) {
    return payload.reduce(function (a, p) { return a + (p.size || 0); }, 0);
  }

  function updateSendProgress(ackedBytes) {
    var total = S.totalBytes || 1;
    var pct = Math.max(0, Math.min(100, Math.round((ackedBytes / total) * 100)));
    if (el.sendBar) el.sendBar.style.width = pct + '%';
    if (el.sendPct) el.sendPct.textContent = pct + '%';
    if (el.sendBytes) el.sendBytes.textContent = fmtBytes(ackedBytes) + ' / ' + fmtBytes(S.totalBytes);
  }

  async function runTransfer() {
    var payload = S.payload;
    var links = S.items.filter(function (x) { return x.kind === 'link'; });

    try {
      S.conn.send({
        t: 'hello',
        message: S.message || '',
        items: payload.map(function (p) { return { name: p.name, size: p.size, mime: p.mime, kind: p.kind }; }),
        links: links.map(function (l) { return { url: l.url }; }),
        total: S.totalBytes
      });
    } catch (e) {
      setStatus(el.sendProgStatus, 'Could not start the transfer. Please try again.', 'bad');
      return;
    }

    for (var i = 0; i < payload.length; i++) {
      if (!S.conn || !S.conn.open) return;
      await sendOne(i, payload[i]);
    }
    try { S.conn.send({ t: 'sent' }); } catch (e) {}
    setStatus(el.sendProgStatus, 'Everything sent. Waiting for the receiver to save…', '', true);
  }

  function sendOne(idx, item) {
    return new Promise(function (resolve, reject) {
      var st = { sent: 0, acked: 0, waiters: [] };
      S.fileState = st;
      S.curIndex = idx;
      S.curName = item.name;

      if (el.sendSub) el.sendSub.textContent = 'Sending: ' + item.name;

      try {
        S.conn.send({ t: 'start', i: idx, name: item.name, size: item.size, mime: item.mime, kind: item.kind });
      } catch (e) { reject(e); return; }

      if (!item.size) {
        try { S.conn.send({ t: 'end', i: idx }); } catch (e) {}
        S.prevAcked += 0;
        resolve();
        return;
      }

      var finish = function () { resolve(); };
      var fail = function (err) { reject(err); };

      (async function loop() {
        try {
          while (st.sent < item.size) {
            if (!S.conn || !S.conn.open) return fail(new Error('closed'));
            if (st.sent - st.acked >= WINDOW_BYTES) {
              await new Promise(function (res) { st.waiters.push(res); });
              continue;
            }
            var end = Math.min(st.sent + CHUNK_SIZE, item.size);
            var buf = await readBlob(item.blob.slice(st.sent, end));
            if (!S.conn || !S.conn.open) return fail(new Error('closed'));
            S.conn.send(buf);
            st.sent = end;
          }
          try { S.conn.send({ t: 'end', i: idx }); } catch (e) {}
          finish();
        } catch (err) {
          fail(err);
        }
      })();
    }).then(function () {
      S.prevAcked += item.size;
      S.fileState = null;
      updateSendProgress(S.prevAcked);
    }).catch(function () {
      setStatus(el.sendProgStatus, 'Transfer stopped. The connection dropped or the file could not be read.', 'bad');
      S.busy = false;
    });
  }

  function onSenderData(data) {
    if (data instanceof ArrayBuffer) return;
    if (!data || typeof data !== 'object' || !data.t) return;

    if (data.t === 'ack') {
      var st = S.fileState;
      if (st && data.i === S.curIndex) {
        st.acked = data.n || 0;
        updateSendProgress(S.prevAcked + st.acked);
        if (st.waiters.length) {
          var w = st.waiters;
          st.waiters = [];
          w.forEach(function (fn) { fn(); });
        }
      }
    } else if (data.t === 'chat') {
      addChat(el.chatLogSend, data.text, 'them');
    } else if (data.t === 'done') {
      S.finished = true;
      S.busy = false;
      finishSender();
    } else if (data.t === 'error') {
      setStatus(el.sendProgStatus, data.message || 'Receiver ne problem batayi.', 'bad');
    }
  }

  function finishSender() {
    if (el.sendBar) el.sendBar.style.width = '100%';
    if (el.sendPct) el.sendPct.textContent = '100%';
    if (el.sendBytes) el.sendBytes.textContent = fmtBytes(S.totalBytes) + ' / ' + fmtBytes(S.totalBytes);
    if (el.doneTitle) el.doneTitle.textContent = 'Delivered';
    if (el.doneSub) el.doneSub.textContent = 'It reached the receiver. You can close this page now.';
    showStage('done');
  }

  /* ---- chat ---- */

  function addChat(log, text, who) {
    if (!log) return;
    var empty = log.querySelector('.chat-empty');
    if (empty) empty.remove();
    var div = document.createElement('div');
    div.className = 'msg ' + who;
    div.innerHTML = '<span class="who">' + (who === 'me' ? 'You' : 'Other side') + '</span>' + esc(text);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function wireChat(form, input, log, getConn) {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = (input.value || '').trim();
      if (!text) return;
      var conn = getConn();
      if (!conn || !conn.open) return;
      try { conn.send({ t: 'chat', text: text }); } catch (err) {}
      addChat(log, text, 'me');
      input.value = '';
    });
  }
  wireChat(el.chatFormSend, el.chatInputSend, el.chatLogSend, function () { return S.conn; });

  /* ---- create code ---- */

  if (el.makeCode) {
    el.makeCode.addEventListener('click', function () {
      if (!peerReady()) {
        setStatus(el.sendStatus, 'Starting the pairing engine…', '', true);
        loadPeer().then(function (ok) {
          if (ok) el.makeCode.click();
          else setStatus(el.sendStatus, PEER_MISSING, 'bad');
        });
        return;
      }
      if (!S.items.length && !S.voice && !el.msgInput.value.trim()) {
        setStatus(el.sendStatus, 'Add a file, link, message or voice note first.', 'bad');
        return;
      }
      S.message = el.msgInput.value.trim();
      el.makeCode.disabled = true;
      setStatus(el.sendStatus, 'Preparing the bundle and reserving a code…', '', true);

      buildPayload().then(function (payload) {
        S.payload = payload;
        S.totalBytes = totalOf(payload);
        S.prevAcked = 0;
        S.finished = false;
        return reserveCode();
      }).then(function (res) {
        S.peer = res.peer;
        S.code = res.code;
        renderCode(res.code);
        showStage('code');
        startCountdown();
        attachSenderPeer(res.peer);
        updateSendProgress(0);
        setStatus(el.codeStatus, 'Waiting for the receiver. Share the code with them.', '', true);
        setStatus(el.sendStatus, '');
        el.makeCode.disabled = false;
      }).catch(function (err) {
        el.makeCode.disabled = false;
        var msg = 'Could not create a code. Please try again.';
        if (err && err.type === 'timeout') msg = 'The pairing service is slow to respond. Try again shortly.';
        if (err && err.type === 'network') msg = 'No internet connection. RTC DROP needs a network to pair the two devices.';
        setStatus(el.sendStatus, msg, 'bad');
      });
    });
  }

  if (el.copyCode) {
    el.copyCode.addEventListener('click', function () {
      var code = S.code || '';
      var done = function () {
        el.copyCode.textContent = 'Copied';
        setTimeout(function () { el.copyCode.textContent = 'Copy code'; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(function () { window.prompt('Copy this code:', code); });
      } else {
        window.prompt('Copy this code:', code);
      }
    });
  }

  if (el.shareCode) {
    el.shareCode.addEventListener('click', function () {
      var text = 'RTC DROP code: ' + (S.code || '') + '\nOpen rtcdrop.vercel.app, choose Receive and type these 12 digits. The code rotates every 5 minutes.';
      if (navigator.share) {
        navigator.share({ title: 'RTC DROP', text: text }).catch(function () {});
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          setStatus(el.codeStatus, 'Message copied. Paste it into any app.', 'good');
        }).catch(function () { window.prompt('Copy this:', text); });
      } else {
        window.prompt('Copy this:', text);
      }
    });
  }

  if (el.newCode) {
    el.newCode.addEventListener('click', function () {
      if (S.busy) return;
      clearInterval(el.__tick);
      rotateCode();
    });
  }

  function resetSender() {
    clearInterval(el.__tick);
    if (S.conn) { try { S.conn.close(); } catch (e) {} }
    if (S.peer) { try { S.peer.destroy(); } catch (e) {} }
    S.retired.forEach(function (r) { clearTimeout(r.timer); try { r.peer.destroy(); } catch (e) {} });
    S.retired = [];
    S.conn = null; S.peer = null; S.code = null; S.busy = false;
    S.fileState = null; S.prevAcked = 0; S.finished = false;
  }

  var cancelBtns = [el.cancelSend, $('#cancelSendBtn2')].filter(Boolean);
  cancelBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      resetSender();
      showStage('pick');
      setStatus(el.sendStatus, 'Transfer cancelled.', 'bad');
      if (el.makeCode) el.makeCode.disabled = !(S.items.length || S.voice);
    });
  });
  if (el.sendAgain) {
    el.sendAgain.addEventListener('click', function () {
      resetSender();
      S.items = []; S.voice = null; S.message = ''; S.payload = [];
      if (el.msgInput) el.msgInput.value = '';
      if (el.voicePreview) el.voicePreview.hidden = true;
      renderItems();
      showStage('pick');
      setStatus(el.sendStatus, '');
    });
  }

  /* ======================================================================
     RECEIVER
     ====================================================================== */

  var R = {
    peer: null, conn: null, code: null,
    meta: null, files: [], received: 0, lastAck: 0,
    parts: [], cur: null, total: 0, prev: 0,
    urls: [], active: false, retry: 0
  };

  var rl = {
    input: $('#codeInput'), connect: $('#connectBtn'), status: $('#recvStatus'),
    wait: $('#rWaitStatus'), expired: $('#rExpiredNote'),
    cancel: $('#recvCancelBtn'), stop: $('#recvStopBtn'),
    bar: $('#recvBar'), pct: $('#recvPct'), bytes: $('#recvBytes'),
    sub: $('#recvProgSub'), progStatus: $('#recvProgStatus'),
    list: $('#doneList'), doneTitle: $('#rDoneTitle'), doneSub: $('#rDoneSub'),
    again: $('#recvAgainBtn'),
    chatLog: $('#chatLogRecv'), chatForm: $('#chatFormRecv'), chatInput: $('#chatInputRecv'),
    sInput: $('#r-input'), sWait: $('#r-wait'), sLive: $('#r-live'), sDone: $('#r-done')
  };

  function showRStage(which) {
    var map = { input: rl.sInput, wait: rl.sWait, live: rl.sLive, done: rl.sDone };
    Object.keys(map).forEach(function (k) { if (map[k]) map[k].hidden = (k !== which); });
    var chat = $('#recvChat');
    if (chat) chat.hidden = !(which === 'live' || which === 'done');
  }

  if (rl.input) {
    rl.input.addEventListener('input', function () {
      var digits = rl.input.value.replace(/\D/g, '').slice(0, CODE_LEN);
      if (rl.input.value !== digits) rl.input.value = digits;
      rl.connect.disabled = digits.length !== CODE_LEN;
      setStatus(rl.status, '');
    });
    rl.input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && rl.input.value.length === CODE_LEN) { e.preventDefault(); rl.connect.click(); }
    });
  }

  function resetReceiver(keepCode) {
    R.active = false;
    if (R.conn) { try { R.conn.close(); } catch (e) {} }
    if (R.peer) { try { R.peer.destroy(); } catch (e) {} }
    R.conn = null; R.peer = null; R.meta = null; R.parts = []; R.cur = null;
    R.received = 0; R.prev = 0; R.lastAck = 0; R.files = [];
    if (!keepCode) R.code = null;
  }

  function dial(code) {
    if (!peerReady()) {
      setStatus(rl.status, 'Starting the pairing engine…', '', true);
      loadPeer().then(function (ok) {
        if (ok) dial(code);
        else setStatus(rl.status, PEER_MISSING, 'bad');
      });
      return;
    }
    resetReceiver(true);
    R.code = code;
    R.active = true;
    rl.connect.disabled = true;
    showRStage('wait');
    setStatus(rl.wait, 'Looking for the sender…', '', true);
    if (rl.expired) rl.expired.hidden = true;

    var peer = new window.Peer(undefined, { debug: 0 });
    R.peer = peer;
    var dialled = false;

    peer.on('open', function () {
      if (dialled || !R.active) return;
      dialled = true;
      var conn = peer.connect(PEER_PREFIX + code, { reliable: true });
      R.conn = conn;

      conn.on('open', function () {
        setStatus(rl.wait, 'Connected. Waiting for the details from the sender…', '', true);
      });
      conn.on('data', onReceiverData);
      conn.on('close', function () {
        if (!R.active) return;
        setStatus(rl.progStatus, 'The sender closed the connection.', 'bad');
        R.active = false;
      });
      conn.on('error', function () {
        setStatus(rl.wait, 'The connection failed. Check the code and try again.', 'bad');
        R.active = false;
        rl.connect.disabled = false;
      });
    });

    peer.on('error', function (err) {
      if (!R.active) return;
      var type = err && err.type;
      R.active = false;
      rl.connect.disabled = false;
      if (type === 'peer-unavailable') {
        showRStage('input');
        if (rl.expired) rl.expired.hidden = false;
        setStatus(rl.status, 'No sender found for that code. Check the 12 digits. Codes rotate every 5 minutes, so ask the sender for the new one.', 'bad');
      } else if (type === 'network' || type === 'server-error' || type === 'socket-error') {
        showRStage('input');
        setStatus(rl.status, 'Could not reach the pairing service. Check your connection.', 'bad');
      } else {
        showRStage('input');
        setStatus(rl.status, 'Something went wrong. Please try again.', 'bad');
      }
    });

    peer.on('disconnected', function () {
      if (R.active) { try { peer.reconnect(); } catch (e) {} }
    });
  }

  if (rl.connect) {
    rl.connect.addEventListener('click', function () {
      var code = rl.input.value.replace(/\D/g, '');
      if (code.length !== CODE_LEN) return;
      dial(code);
    });
  }

  function onReceiverData(data) {
    if (data instanceof ArrayBuffer) { absorbChunk(data); return; }
    if (data && data instanceof Uint8Array) { absorbChunk(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)); return; }
    if (!data || typeof data !== 'object' || !data.t) return;

    if (data.t === 'recode') {
      // The sender's code rotated; the app hands us the fresh one.
      if (rl.input) rl.input.value = data.code;
      setStatus(rl.wait, 'The code refreshed. Reconnecting automatically…', 'good');
      R.retry = (R.retry || 0) + 1;
      if (R.retry <= 3) setTimeout(function () { dial(data.code); }, 700);
      return;
    }

    if (data.t === 'hello') {
      R.meta = data;
      R.total = data.total || 0;
      R.prev = 0;
      R.files = [];
      R.parts = [];
      R.received = 0;
      showRStage('live');
      if (rl.sub) rl.sub.textContent = 'Receiver ready. The sender is on it.';
      updateRecvProgress(0);
      if (data.message) addChat(rl.chatLog, data.message, 'them');
      setStatus(rl.progStatus, 'Receiving…', '', true);
      try { R.conn.send({ t: 'accept' }); } catch (e) {}
      return;
    }

    if (data.t === 'start') {
      R.cur = { i: data.i, name: data.name, size: data.size, mime: data.mime, kind: data.kind, parts: [] };
      R.parts = R.cur.parts;
      R.received = 0;
      R.lastAck = 0;
      if (rl.sub) rl.sub.textContent = 'Receiving: ' + data.name;
      return;
    }

    if (data.t === 'end') {
      closeCurrentFile();
      return;
    }

    if (data.t === 'sent') {
      finishReceive();
      return;
    }

    if (data.t === 'chat') {
      addChat(rl.chatLog, data.text, 'them');
      return;
    }
  }

  function absorbChunk(buf) {
    if (!R.cur) return;
    R.cur.parts.push(buf);
    R.received += buf.byteLength;
    updateRecvProgress(R.prev + R.received);
    if (R.received - R.lastAck >= ACK_EVERY) {
      R.lastAck = R.received;
      try { R.conn.send({ t: 'ack', i: R.cur.i, n: R.received }); } catch (e) {}
    }
  }

  function closeCurrentFile() {
    if (!R.cur) return;
    var f = R.cur;
    var blob = new Blob(f.parts, { type: f.mime || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    R.urls.push(url);
    R.files.push({ name: f.name, size: blob.size, mime: f.mime, kind: f.kind, url: url });
    f.parts = [];          // free the chunks straight away: no 2x memory
    R.parts = [];
    R.prev += f.size || blob.size;
    R.cur = null;
    updateRecvProgress(R.prev);
  }

  function updateRecvProgress(doneBytes) {
    var total = R.total || 1;
    var pct = Math.max(0, Math.min(100, Math.round((doneBytes / total) * 100)));
    if (rl.bar) rl.bar.style.width = pct + '%';
    if (rl.pct) rl.pct.textContent = pct + '%';
    if (rl.bytes) rl.bytes.textContent = fmtBytes(doneBytes) + ' / ' + fmtBytes(R.total);
  }

  function finishReceive() {
    if (R.cur) closeCurrentFile();
    var meta = R.meta || {};
    var links = (meta.links || []);
    var list = rl.list;
    if (list) {
      list.innerHTML = '';
      R.files.forEach(function (f) {
        var li = document.createElement('li');
        li.className = 'item';
        var sub = fmtBytes(f.size) + (f.mime ? ' · ' + f.mime : '');
        li.innerHTML =
          '<span class="ic">' + iconFor(f.kind === 'voice' ? 'voice' : (f.kind === 'zip' ? 'zip' : 'file'), f.mime) + '</span>' +
          '<span class="meta"><span class="nm">' + esc(f.name) + '</span><span class="sb">' + esc(sub) + '</span></span>' +
          '<a class="btn btn-sm" download="' + esc(f.name) + '" href="' + f.url + '">Save</a>';
        if (f.kind === 'voice') {
          var audio = document.createElement('audio');
          audio.controls = true;
          audio.src = f.url;
          audio.style.cssText = 'width:100%;margin-top:8px;height:36px';
          var wrap = document.createElement('div');
          wrap.style.cssText = 'width:100%';
          wrap.appendChild(audio);
          li.appendChild(wrap);
        }
        list.appendChild(li);
      });

      links.forEach(function (l, i) {
        var li = document.createElement('li');
        li.className = 'item';
        li.innerHTML =
          '<span class="ic">' + iconFor('link', '') + '</span>' +
          '<span class="meta"><span class="nm">' + esc(l.url) + '</span><span class="sb">Link</span></span>' +
          '<a class="btn btn-sm" target="_blank" rel="noopener noreferrer nofollow" href="' + esc(l.url) + '">Open</a>';
        list.appendChild(li);
      });
    }

    if (rl.doneTitle) rl.doneTitle.textContent = R.files.length ? 'Received' : 'Message received';
    if (rl.doneSub) rl.doneSub.textContent = R.files.length
      ? 'Save from the list below. This copy lives only in this page\'s memory. It disappears when you close the tab.'
      : 'No files were sent, just a message.';

    try { R.conn.send({ t: 'done' }); } catch (e) {}
    R.active = false;
    showRStage('done');
    if (rl.connect) rl.connect.disabled = false;
  }

  if (rl.cancel) {
    rl.cancel.addEventListener('click', function () {
      resetReceiver(true);
      showRStage('input');
      if (rl.connect) rl.connect.disabled = false;
      setStatus(rl.status, 'Cancelled. You can try the same code again.', 'bad');
    });
  }
  if (rl.stop) {
    rl.stop.addEventListener('click', function () {
      resetReceiver(true);
      showRStage('input');
      if (rl.connect) rl.connect.disabled = false;
      setStatus(rl.status, 'Receiving cancelled.', 'bad');
    });
  }
  if (rl.again) {
    rl.again.addEventListener('click', function () {
      R.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
      R.urls = [];
      resetReceiver(false);
      if (rl.input) { rl.input.value = ''; }
      if (rl.list) rl.list.innerHTML = '';
      showRStage('input');
      if (rl.connect) rl.connect.disabled = true;
      setStatus(rl.status, '');
    });
  }

  wireChat(rl.chatForm, rl.chatInput, rl.chatLog, function () { return R.conn; });

  window.addEventListener('beforeunload', function () {
    R.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (e) {} });
  });

  /* ---------------- PWA install ---------------- */

  var installBtn = $('#installBtn');
  var deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) installBtn.hidden = false;
  });

  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (!deferredPrompt) {
        var ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
        window.alert(ios
          ? 'On iPhone or iPad: tap Share, then "Add to Home Screen".'
          : 'Open the browser menu (⋮) and choose "Install app" or "Add to Home screen".');
        return;
      }
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () {
        deferredPrompt = null;
        installBtn.hidden = true;
      });
    });
  }

  window.addEventListener('appinstalled', function () { if (installBtn) installBtn.hidden = true; });

  /* ---------------- service worker ---------------- */

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* offline shell optional */ });
    });
  }

  /* ---------------- footer year + version ---------------- */

  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  var verEl = $('#appVersion');
  if (verEl) verEl.textContent = 'v' + APP_VERSION;

  /* ---------------- motion ---------------- */

  var header = $('#siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  (function reveal() {
    var nodes = $$('.reveal');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    nodes.forEach(function (n) { io.observe(n); });
  })();

  /* ---------------- deep links ---------------- */

  if (location.hash === '#receive') showTab('receive');
  if (location.hash === '#send') showTab('send');
})();
