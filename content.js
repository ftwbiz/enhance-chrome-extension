(function () {
  'use strict';
  if (window.__streamLoupe) return;
  window.__streamLoupe = { active: false };

  var BLOCK_SEL = 'p,li,blockquote,pre,h1,h2,h3,h4,h5,h6,td,th,figcaption,caption,dd,dt';
  var HANDLE = 'ftwbiz';
  var current = null;
  var voiceOn = true;
  try { voiceOn = localStorage.getItem('loupe-voice') !== '0'; } catch (e) {}
  var voiceChoice = 'browser';
  var voiceTone = 'normal';
  var uiSettings = { spotlight: true, avatar: true, mark: true, pos: 'auto' };

  var voiceList = [];
  function refreshVoiceList() {
    try {
      var vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
      if (vs && vs.length) voiceList = Array.prototype.slice.call(vs);
    } catch (e) {}
    return voiceList;
  }
  try { if (window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', refreshVoiceList); } catch (e) {}
  refreshVoiceList();

  function normVoiceName(s) { return String(s || '').toLowerCase(); }
  function findBrowserVoice(want) {
    if (!want) return null;
    var vs = refreshVoiceList(), i, w = normVoiceName(want);
    for (i = 0; i < vs.length; i++) if (vs[i].voiceURI === want) return vs[i];
    for (i = 0; i < vs.length; i++) if (normVoiceName(vs[i].voiceURI) === w) return vs[i];
    for (i = 0; i < vs.length; i++) if (vs[i].name === want) return vs[i];
    for (i = 0; i < vs.length; i++) if (normVoiceName(vs[i].name) === w) return vs[i];
    for (i = 0; i < vs.length; i++) {
      var vn = normVoiceName(vs[i].name);
      if (vn && (vn.indexOf(w + ' ') === 0 || vn.indexOf(w + '(') === 0 || vn.indexOf(w + '-') === 0)) return vs[i];
    }
    return null;
  }

  var cachedBrowserVoice = null;
  var cachedBrowserVoiceKey = '';
  function chosenBrowserVoice() {
    if (!voiceChoice || voiceChoice.indexOf('browser:') !== 0) {
      cachedBrowserVoice = null;
      cachedBrowserVoiceKey = '';
      return null;
    }
    var key = voiceChoice.slice(8);
    var found = findBrowserVoice(key);
    if (found) {
      cachedBrowserVoice = found;
      cachedBrowserVoiceKey = key;
      return found;
    }
    if (cachedBrowserVoice && cachedBrowserVoiceKey === key) return cachedBrowserVoice;
    return null;
  }

  var voiceOffline = false;
  function updateVoiceLabel() {
    var el = document.getElementById('stream-loupe-label');
    if (!el) return;
    el.textContent = !voiceOn ? 'ENHANCE · MUTED' : (voiceOffline ? 'ENHANCE · VOICE OFFLINE' : 'ENHANCE');
  }
  function markVoiceOffline() {
    voiceOffline = true;
    updateVoiceLabel();
  }
  function setVoiceChoice(v) {
    var prev = voiceChoice;
    voiceChoice = v || 'browser';
    if (prev !== voiceChoice) {
      voiceOffline = false;
      updateVoiceLabel();
    }
  }

  function applySettings(o) {
    if (!o) return;
    if (typeof o.voice === 'string') setVoiceChoice(o.voice);
    if (typeof o.tone === 'string') voiceTone = o.tone;
    if (typeof o.spotlight === 'boolean') uiSettings.spotlight = o.spotlight;
    if (typeof o.avatar === 'boolean') uiSettings.avatar = o.avatar;
    if (typeof o.mark === 'boolean') uiSettings.mark = o.mark;
    if (typeof o.pos === 'string') uiSettings.pos = o.pos;
  }

  try {
    if (window.chrome && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get({ enhanceVoice: 'browser', enhanceTone: 'normal', enhanceSpotlight: true, enhanceAvatar: true, enhanceMark: true, enhancePos: 'auto' }, function (o) {
        applySettings({ voice: o.enhanceVoice, tone: o.enhanceTone, spotlight: o.enhanceSpotlight, avatar: o.enhanceAvatar, mark: o.enhanceMark, pos: o.enhancePos });
      });
      chrome.storage.onChanged.addListener(function (ch, area) {
        if (area !== 'local') return;
        if (ch.enhanceVoice) setVoiceChoice(ch.enhanceVoice.newValue);
        if (ch.enhanceTone) voiceTone = ch.enhanceTone.newValue || 'normal';
        if (ch.enhanceSpotlight) uiSettings.spotlight = !!ch.enhanceSpotlight.newValue;
        if (ch.enhanceAvatar) uiSettings.avatar = !!ch.enhanceAvatar.newValue;
        if (ch.enhanceMark) uiSettings.mark = !!ch.enhanceMark.newValue;
        if (ch.enhancePos) uiSettings.pos = ch.enhancePos.newValue || 'auto';
      });
    }
  } catch (e) {}

  function start() {
    var state = { x: innerWidth / 2, y: innerHeight / 2, raf: 0, lastKey: '' };
    var lastSentence = '';

    function pickVoice() {
      try {
        var chosen = chosenBrowserVoice();
        if (chosen) return chosen;
        var vs = refreshVoiceList();
        var prefs = ['Google UK English Female', 'Microsoft Sonia', 'Sonia', 'Libby', 'Maisie', 'Martha', 'Kate', 'Serena', 'Hazel', 'Alice', 'Ava', 'Zoe'];
        for (var p = 0; p < prefs.length; p++) {
          for (var i = 0; i < vs.length; i++) {
            if (vs[i].name && vs[i].name.toLowerCase().indexOf(prefs[p].toLowerCase()) !== -1) return vs[i];
          }
        }
        for (var i2 = 0; i2 < vs.length; i2++) {
          if (vs[i2].lang && vs[i2].lang.indexOf('en-GB') === 0) return vs[i2];
        }
      } catch (e) {}
      return null;
    }

    var speakSeq = 0;
    var speakTimer = 0;
    var audioCtx = null;
    var sources = [];
    var streamCarry = new Uint8Array(0);
    var streamNext = 0;
    var streamPort = null;
    var fallbackTimer = 0;
    var curText = '';

    function stopSpeech() {
      speakSeq++;
      if (speakTimer) { clearTimeout(speakTimer); speakTimer = 0; }
      if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0; }
      try { sources.forEach(function (s) { try { s.stop(); } catch (e) {} }); } catch (e) {}
      sources = [];
      streamCarry = new Uint8Array(0);
      streamNext = 0;
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    }

    function browserSpeak(text) {
      if (!('speechSynthesis' in window)) return;
      var mySeq = speakSeq;
      var wantsChosen = voiceChoice && voiceChoice.indexOf('browser:') === 0;
      var picked = wantsChosen ? chosenBrowserVoice() : null;

      function speakWith(v) {
        if (mySeq !== speakSeq) return;
        try {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(text);
          u.lang = 'en-GB';
          u.rate = 1.06;
          u.pitch = 1.0;
          if (!v) v = pickVoice();
          if (v) { u.voice = v; if (v.lang) u.lang = v.lang; }
          speechSynthesis.speak(u);
        } catch (e) {}
      }

      if (wantsChosen && !picked && refreshVoiceList().length === 0) {
        var finished = false;
        var pollId = 0;
        var timeoutId = 0;
        function cleanup() {
          if (pollId) { clearInterval(pollId); pollId = 0; }
          if (timeoutId) { clearTimeout(timeoutId); timeoutId = 0; }
          try { speechSynthesis.removeEventListener('voiceschanged', onVoices); } catch (e) {}
        }
        function check() {
          if (finished) return;
          if (mySeq !== speakSeq) { finished = true; cleanup(); return; }
          var v = chosenBrowserVoice();
          if (v || refreshVoiceList().length > 0) {
            finished = true;
            cleanup();
            speakWith(v);
          }
        }
        function onVoices() { check(); }
        try { speechSynthesis.addEventListener('voiceschanged', onVoices); } catch (e) {}
        pollId = setInterval(check, 100);
        timeoutId = setTimeout(function () {
          if (finished) return;
          finished = true;
          cleanup();
          if (mySeq === speakSeq) speakWith(chosenBrowserVoice());
        }, 900);
        check();
        return;
      }
      speakWith(picked);
    }

    function getCtx() {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
        return audioCtx;
      } catch (e) { return null; }
    }

    function playChunk(b64) {
      try {
        var ctx = getCtx();
        if (!ctx) return;
        try { speechSynthesis.cancel(); } catch (e) {}
        var bin = atob(b64), len = bin.length, bytes = new Uint8Array(len);
        for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
        var combined = new Uint8Array(streamCarry.length + bytes.length);
        combined.set(streamCarry);
        combined.set(bytes, streamCarry.length);
        var usable = Math.floor(combined.length / 4) * 4;
        if (usable > 0) {
          var f32 = new Float32Array(combined.buffer, combined.byteOffset, usable / 4);
          var buffer = ctx.createBuffer(1, usable / 4, 48000);
          buffer.copyToChannel(f32, 0);
          var src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(ctx.destination);
          if (streamNext < ctx.currentTime + 0.06) streamNext = ctx.currentTime + 0.06;
          src.start(streamNext);
          streamNext += buffer.duration;
          sources.push(src);
          src.onended = function () {
            var idx = sources.indexOf(src);
            if (idx > -1) sources.splice(idx, 1);
          };
        }
        streamCarry = combined.slice(usable);
      } catch (e) {}
    }

    function ensurePort() {
      if (streamPort) return streamPort;
      try {
        var port = chrome.runtime.connect({ name: 'caramel-stream' });
        port.onMessage.addListener(function (m) {
          if (!m) return;
          if (m.type === 'chunk') {
            if (m.id !== speakSeq) return;
            if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0; }
            voiceOffline = false;
            updateVoiceLabel();
            playChunk(m.data);
          } else if (m.type === 'error') {
            if (m.id !== speakSeq) return;
            if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = 0; }
            if (voiceChoice === 'browser' || voiceChoice.indexOf('browser:') === 0) browserSpeak(curText);
            else markVoiceOffline();
          }
        });
        port.onDisconnect.addListener(function () { streamPort = null; });
        streamPort = port;
      } catch (e) { streamPort = null; }
      return streamPort;
    }

    function speak(text) {
      if (!voiceOn) return;
      stopSpeech();
      voiceOffline = false;
      updateVoiceLabel();
      var seq = ++speakSeq;
      curText = text;
      speakTimer = setTimeout(function () {
        speakTimer = 0;
        if (seq !== speakSeq) return;
        if (voiceChoice === 'browser' || voiceChoice.indexOf('browser:') === 0) { browserSpeak(text); return; }
        var port = ensurePort();
        if (!port) { markVoiceOffline(); return; }
        try {
          port.postMessage({ type: 'speak', id: seq, text: text, voice: voiceChoice, style: voiceTone });
        } catch (e) { markVoiceOffline(); return; }
        fallbackTimer = setTimeout(function () {
          fallbackTimer = 0;
          if (seq !== speakSeq) return;
          if (voiceChoice === 'browser' || voiceChoice.indexOf('browser:') === 0) browserSpeak(text);
          else markVoiceOffline();
        }, 15000);
      }, 320);
    }

    var spot = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    spot.id = 'stream-loupe-spot';
    spot.setAttribute('style', 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:2147483646;pointer-events:none;display:none;');
    var spotPathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    spotPathEl.setAttribute('fill', 'rgba(3,5,8,.68)');
    spotPathEl.setAttribute('fill-rule', 'evenodd');
    spot.appendChild(spotPathEl);

    var root = document.createElement('div');
    root.id = 'stream-loupe-overlay';
    root.style.cssText = [
      'position:fixed', 'left:0', 'right:0', 'margin:0 auto', 'z-index:2147483647', 'pointer-events:none',
      'display:none', 'width:fit-content', 'max-width:min(900px,88vw)', 'padding:18px 26px 22px', 'border-radius:18px',
      'background:rgba(9,11,15,.97)', 'color:#f2f6fa', 'border:1px solid rgba(255,255,255,.16)',
      'box-shadow:0 24px 80px rgba(0,0,0,.65)',
      'font:600 36px/1.35 ui-sans-serif,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',
      'letter-spacing:0', 'backdrop-filter:blur(8px)', '-webkit-backdrop-filter:blur(8px)',
      'opacity:1', 'transition:opacity .12s ease'
    ].join(';');

    var tag = document.createElement('div');
    tag.style.cssText = 'display:flex;align-items:center;gap:7px;margin-bottom:10px;font:700 10px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:.14em;color:#94a1b2;';
    var dot = document.createElement('span');
    dot.style.cssText = 'width:6px;height:6px;border-radius:50%;background:#ff9b2f;box-shadow:0 0 8px rgba(255,155,47,.85);flex:none;';
    var lbl = document.createElement('span');
    lbl.id = 'stream-loupe-label';
    lbl.textContent = !voiceOn ? 'ENHANCE · MUTED' : (voiceOffline ? 'ENHANCE · VOICE OFFLINE' : 'ENHANCE');
    tag.append(dot, lbl);

    var body = document.createElement('div');
    body.style.cssText = 'display:flex;align-items:center;gap:20px;';
    root.append(tag, body);
    var hd = document.createElement('span');
    hd.textContent = HANDLE;
    hd.style.cssText = 'position:absolute;right:18px;bottom:8px;color:#dfe7f0;font:800 16px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:.16em;opacity:.32;';
    root.appendChild(hd);
    document.documentElement.appendChild(spot);
    document.documentElement.appendChild(root);

    function caretAt(x, y) {
      if (document.caretRangeFromPoint) {
        try { return document.caretRangeFromPoint(x, y); } catch (e) {}
      }
      if (document.caretPositionFromPoint) {
        try {
          var p = document.caretPositionFromPoint(x, y);
          if (p && p.offsetNode) {
            var r = document.createRange();
            r.setStart(p.offsetNode, p.offset);
            r.collapse(true);
            return r;
          }
        } catch (e) {}
      }
      return null;
    }

    function blockOf(el) {
      var tt = el.closest && el.closest('[data-testid="tweetText"]');
      if (tt) return tt;
      var art = el.closest && el.closest('article');
      if (art) {
        var att = art.querySelector('[data-testid="tweetText"]');
        if (att) return att;
      }
      var b = el.closest && el.closest(BLOCK_SEL);
      if (b) return b;
      var cur = el, best = el;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        if ((cur.textContent || '').length > 900) break;
        best = cur;
        cur = cur.parentElement;
      }
      return best;
    }


    function avatarFor(x, y) {
      var el = document.elementFromPoint ? document.elementFromPoint(x, y) : null;
      if (!el || !el.closest) return null;
      var a = el.closest('a[href]');
      if (!a) return null;
      var href = (a.getAttribute('href') || '').split('?')[0];
      if (!/^\/[A-Za-z0-9_]{1,15}\/?$/.test(href)) return null;
      var seg = href.replace(/\//g, '');
      var img = a.querySelector('img');
      if (!img) {
        var scope = a.closest('article') || a.closest('[data-testid="tweet"]') || a.parentElement;
        if (scope) {
          var sel = 'a[href="/' + seg + '"] img, a[href="/' + seg + '/"] img';
          var list = scope.querySelectorAll(sel);
          for (var i = 0; i < list.length; i++) {
            if (list[i].src && /profile_images/.test(list[i].src)) { img = list[i]; break; }
          }
          if (!img && list.length) img = list[0];
        }
      }
      if (img && img.src) return img.src;
      return null;
    }


    function rangeRects(block, s, e) {
      try {
        var walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, null);
        var node, pos = 0, startNode = null, startOff = 0, endNode = null, endOff = 0;
        while ((node = walker.nextNode())) {
          var len = node.nodeValue.length;
          if (!startNode && s <= pos + len) { startNode = node; startOff = s - pos; }
          if (e <= pos + len) { endNode = node; endOff = e - pos; break; }
          pos += len;
        }
        if (!startNode || !endNode) return [];
        var r = document.createRange();
        r.setStart(startNode, Math.max(0, startOff));
        r.setEnd(endNode, Math.max(0, endOff));
        return Array.prototype.slice.call(r.getClientRects());
      } catch (err) { return []; }
    }

    function spotD(rects) {
      var w = window.innerWidth, h = window.innerHeight;
      var d = 'M0 0H' + w + 'V' + h + 'H0Z';
      for (var i = 0; i < rects.length; i++) {
        var r = rects[i];
        if (r.width < 2 || r.height < 2) continue;
        d += 'M' + r.left.toFixed(1) + ' ' + r.top.toFixed(1) + 'H' + (r.left + r.width).toFixed(1) + 'V' + (r.top + r.height).toFixed(1) + 'H' + r.left.toFixed(1) + 'Z';
      }
      return d;
    }

    function analyze() {
      var av = uiSettings.avatar ? avatarFor(state.x, state.y) : null;
      if (av) {
        var hit = document.elementFromPoint ? document.elementFromPoint(state.x, state.y) : null;
        var sc = hit && hit.closest ? (hit.closest('article') || hit.closest('[data-testid="tweet"]')) : null;
        var tt = '';
        if (sc) {
          var te = sc.querySelector('[data-testid="tweetText"]');
          if (te) tt = (te.textContent || '').replace(/\s+/g, ' ').trim();
        }
        if (tt) {
          var mm = tt.match(/^.*?[.!?。！？](\s|$)/);
          tt = mm ? mm[0].trim() : tt.slice(0, 260);
          return { avatar: av, sentence: tt, key: 'A:' + av + '|' + tt };
        }
        return { avatar: av, key: 'A:' + av };
      }
      var range = caretAt(state.x, state.y);
      if (!range) return null;
      var node = range.startContainer;
      if (!node || node.nodeType !== 3) return null;
      if (root.contains(node)) return null;
      var parent = node.parentElement;
      if (!parent || root.contains(parent)) return null;
      var block = blockOf(parent);
      if (!block || root.contains(block)) return null;
      var txt = block.textContent || '';
      if (txt.length < 2) return null;

      var off = -1;
      try {
        var r = document.createRange();
        r.setStart(block, 0);
        r.setEnd(node, range.startOffset);
        off = r.toString().length;
      } catch (e) { return null; }
      if (off < 0 || off > txt.length) return null;

      var isEnd = function (c) {
        return c === '.' || c === '!' || c === '?' || c === '。' || c === '！' || c === '？' || c === '\n';
      };
      var s = off, e = off;
      while (s > 0 && !isEnd(txt[s - 1])) s--;
      while (e < txt.length && !isEnd(txt[e])) e++;
      if (e < txt.length) e++;
      while (e < txt.length && /["'”’)\]]/.test(txt[e])) e++;
      if (e - s < 3) return null;
      if (e - s > 560) {
        var mid = Math.min(Math.max(off, s + 280), e - 280);
        s = Math.max(s, mid - 280);
        e = Math.min(e, mid + 280);
      }

      var ws = Math.min(Math.max(off, s), e);
      var we = ws;
      if (ws > s && !/\s/.test(txt[ws - 1])) { while (ws > s && !/\s/.test(txt[ws - 1])) ws--; }
      while (we < e && !/\s/.test(txt[we])) we++;

      var clean = function (t) { return t.replace(/\s+/g, ' '); };
      var before = clean(txt.slice(s, ws));
      var word = clean(txt.slice(ws, we));
      var after = clean(txt.slice(we, e));
      var sc2 = block.closest('article') || block.closest('[data-testid="tweet"]');
      var av2 = null;
      if (uiSettings.avatar && sc2) {
        var imgs = sc2.querySelectorAll('img[src*="profile_images"]');
        if (imgs.length) av2 = imgs[0].src;
      }
      return { before: before, word: word, after: after, avatar: av2, rects: rangeRects(block, s, e), key: (av2 || '') + '|' + before + '|' + word + '|' + after };
    }

    function render(info) {
      if (!info) {
        if (state.lastKey) { root.style.opacity = '0.35'; }
        else { root.style.display = 'none'; spot.style.display = 'none'; }
        return;
      }
      root.style.display = 'block';
      if (uiSettings.spotlight) {
        spot.style.display = 'block';
        spotPathEl.setAttribute('d', spotD(info.rects || []));
      } else {
        spot.style.display = 'none';
      }
      if (hd) hd.style.display = uiSettings.mark ? '' : 'none';
      root.style.opacity = '1';
      var stext = info.sentence || ((info.before || '') + (info.word || '') + (info.after || ''));
      stext = stext.replace(/\s+/g, ' ').trim();
      if (stext && stext !== lastSentence) { lastSentence = stext; speak(stext); }
      if (info.key === state.lastKey) return;
      state.lastKey = info.key;

      body.textContent = '';
      if (info.avatar) {
        var im = document.createElement('img');
        im.src = info.avatar;
        im.style.cssText = 'display:block;width:72px;height:72px;border-radius:50%;object-fit:cover;flex:none;border:2px solid rgba(255,255,255,.22);';
        body.appendChild(im);
      }
      if (info.sentence) {
        var tx = document.createElement('div');
        tx.style.cssText = 'min-width:0;';
        tx.textContent = info.sentence;
        body.appendChild(tx);
      } else if (info.before || info.word || info.after) {
        var wrap = document.createElement('div');
        wrap.style.cssText = 'min-width:0;';
        if (info.before) {
          var b = document.createElement('span');
          b.textContent = info.before;
          wrap.appendChild(b);
        }
        if (info.word) {
          var m = document.createElement('span');
          m.textContent = info.word;
          m.style.cssText = 'color:#ffb347;text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:6px;text-decoration-color:#ffb347;';
          wrap.appendChild(m);
        }
        if (info.after) {
          var a = document.createElement('span');
          a.textContent = info.after;
          wrap.appendChild(a);
        }
        body.appendChild(wrap);
      }
    }

    function update() {
      state.raf = 0;
      var edge = Math.round(window.innerHeight * 0.16);
      var placeTop;
      if (uiSettings.pos === 'top') placeTop = true;
      else if (uiSettings.pos === 'bottom') placeTop = false;
      else placeTop = state.y > window.innerHeight / 2;
      if (placeTop) { root.style.top = edge + 'px'; root.style.bottom = 'auto'; }
      else { root.style.top = 'auto'; root.style.bottom = edge + 'px'; }
      render(analyze());
    }

    function resumeCtx() {
      if (audioCtx && audioCtx.state === 'suspended') { try { audioCtx.resume(); } catch (e) {} }
    }

    function schedule() {
      if (!state.raf) state.raf = requestAnimationFrame(update);
    }

    function onMove(e) { state.x = e.clientX; state.y = e.clientY; schedule(); }
    function onScroll() { schedule(); }
    function onKey(e) {
      if (e.key === 'Escape') {
        var t = e.target;
        var tagName = t && t.tagName;
        if (tagName === 'INPUT' || tagName === 'TEXTAREA' || (t && t.isContentEditable)) return;
        stop();
      }
    }

    function destroy() {
      window.removeEventListener('mousemove', onMove, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', resumeCtx, true);
      if (state.raf) cancelAnimationFrame(state.raf);
      stopSpeech();
      if (root.parentNode) root.parentNode.removeChild(root);
      if (spot.parentNode) spot.parentNode.removeChild(spot);
    }

    window.addEventListener('mousemove', onMove, true);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', resumeCtx, true);
    try { getCtx(); } catch (e) {}
    schedule();
    return { destroy: destroy, silence: stopSpeech };
  }

  function stop() {
    if (current) { current.destroy(); current = null; }
    sendState();
  }

  function toggle() {
    if (current) { stop(); } else { current = start(); }
    sendState();
  }

  function sendState() {
    try {
      if (window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: 'loupe-state', on: !!current, muted: !voiceOn });
      }
    } catch (e) {}
  }

  function toggleVoice() {
    voiceOn = !voiceOn;
    try { localStorage.setItem('loupe-voice', voiceOn ? '1' : '0'); } catch (e) {}
    if (!voiceOn && current && current.silence) current.silence();
    updateVoiceLabel();
    sendState();
  }

  var keyDownAt = 0, keyStarted = false;
  function isTyping(t) {
    var tagName = t && t.tagName;
    return tagName === 'INPUT' || tagName === 'TEXTAREA' || !!(t && t.isContentEditable);
  }
  window.addEventListener('keydown', function (e) {
    if (e.code !== 'Backquote' && e.key !== '`') return;
    if (isTyping(e.target)) return;
    if (e.repeat) { e.preventDefault(); return; }
    e.preventDefault();
    if (current) { stop(); return; }
    current = start();
    sendState();
    keyDownAt = performance.now();
    keyStarted = true;
  }, true);
  window.addEventListener('keyup', function (e) {
    if (e.code !== 'Backquote' && e.key !== '`') return;
    if (isTyping(e.target)) return;
    if (!keyStarted) return;
    keyStarted = false;
    if (performance.now() - keyDownAt > 250) stop();
  }, true);

  window.addEventListener('keydown', function (e) {
    if (e.key !== 'v' && e.key !== 'V') return;
    if (isTyping(e.target)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    toggleVoice();
  }, true);

  function pollRemote() {
    try {
      if (window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
        chrome.runtime.sendMessage({ type: 'get-settings' }, function (resp) {
          if (resp && resp.ok && resp.settings) applySettings(resp.settings);
        });
      }
    } catch (e) {}
  }
  setInterval(pollRemote, 1500);
  pollRemote();

  window.__streamLoupe.toggle = toggle;
  sendState();
})();
