/* Segment 10 · Module 3 Assessment · engine (helpers, voice, timer, pop-ups), carried over from the Segment 5 app. */
'use strict';

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const announce = m => { const l = $('#live'); l.textContent = ''; requestAnimationFrame(() => { l.textContent = m; }); };
const LOCK_STAGES = true;    // a test: one stage after another (add ?review to the address to open everything)
const REVIEW = /[?&]review\b/.test(location.search);
const LINES = window.S10_LINES || {};
const L = id => LINES[id] !== undefined ? LINES[id] : id;               // text for a line ID (or the text itself)
const plain = html => String(html).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/[‘’]/g, "'");
const IMG = 'assets/img/';
const NOTO = n => `<img class="noto" src="assets/icons/${n}.svg" alt="">`;   // Noto Emoji icons (Apache 2.0)
const FB_ICON = { good: 'tick', fix: 'bulb', reveal: 'bulb', info: 'speaker' };   // simple status icons (no character faces);

/* ---------------- sound effects ---------------- */
const Sfx = {
  on: true, pool: {},
  play(n) {
    if (!this.on || (window.S5Sound && S5Sound.muted)) return;
    try {
      const list = this.pool[n] || (this.pool[n] = [0, 1].map(() => { const a = new Audio(`assets/sfx/${n}.wav`); a.preload = 'auto'; a.volume = .55; return a; }));
      const a = list.find(x => x.paused) || list[0]; a.currentTime = 0; a.play().catch(() => {});
    } catch (e) { /* no audio */ }
  }
};

/* ---------------- voice: recorded clips by line ID, device speech as fallback ---------------- */
const Voice = {
  on: true, last: [], lastAny: [], audio: new Audio(), token: 0,
  pick() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    return vs.find(v => /en[-_]IN/i.test(v.lang)) || vs.find(v => /en[-_]GB/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  },
  /* ids: a line ID, a list of IDs, or plain text */
  play(ids, keep = true) {
    ids = [].concat(ids).filter(Boolean);
    if (keep) this.last = ids;
    this.lastAny = ids;
    this.stop();
    if (!this.on || !ids.length) return;
    if (window.S5Sound) S5Sound.apply();
    // a stage is opening behind the dark title screen: speak only once that screen has gone
    if (typeof Motion !== 'undefined' && Motion.busy) { this.pending = [ids, keep]; return; }
    const tok = ++this.token;
    const step = i => {
      if (tok !== this.token) return;
      if (i >= ids.length) { Cap.hide(); const f = this.after; this.after = null; if (f) f(); return; }
      const id = ids[i];
      Cap.show(id);
      if (LINES[id] === undefined) { this.tts(plain(id), () => step(i + 1)); return; }
      const a = this.audio;
      a.onended = () => { Karaoke.stop(); step(i + 1); };
      a.onerror = () => { if (tok === this.token) this.tts(plain(LINES[id]), () => step(i + 1), id); };
      a.src = `assets/vo/${id}.mp3`;
      try { if (window.NarrLevel && NarrLevel.ctx && NarrLevel.ctx.state !== 'running') NarrLevel.ctx.resume(); } catch (e) { /* none */ }
      a.play().then(() => { if (tok === this.token) Karaoke.start(id, a); })
        .catch(() => { if (tok === this.token) this.tts(plain(LINES[id]), () => step(i + 1), id); });
    };
    step(0);
  },
  tts(text, done, id) {
    if (!('speechSynthesis' in window)) { done && done(); return; }
    try {
      speechSynthesis.cancel();
      this.ttsAt = Date.now(); this.ttsMax = 4000 + text.length * 110;   // a generous length for the line (see voiceBusy)
      const u = new SpeechSynthesisUtterance(text); u.volume = window.S5Sound && S5Sound.muted ? 0 : 1;
      const v = this.pick(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
      if (id) { Karaoke.prepare(id); u.onboundary = e => Karaoke.at(id, e.charIndex / Math.max(1, text.length)); }
      u.rate = .92; u.onend = () => { Karaoke.stop(); done && done(); };
      speechSynthesis.speak(u);
    } catch (e) { done && done(); }
  },
  replay() { if (this.last.length) this.play(this.last); },
  again() { const t = this.lastAny.length ? this.lastAny : this.last; if (t.length) this.play(t, false); },
  stop() { this.pending = null; this.token++; this.after = null; Karaoke.stop(); Cap.hide(); try { this.audio.pause(); } catch (e) { /* none */ } try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
};


/* ---------------- read-along: the word being spoken lights up in blue ----------------
   Any element with data-vo="<line ID>" follows its clip. Words are timed from where they sit in the
   spoken line (the clips have no word timings), which keeps the highlight close to the voice. */
const Karaoke = {
  raf: 0, cur: null,
  words(el) {
    if (!el.dataset.kar) {
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest('.sico, .steps b, svg') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
      const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach(n => {
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'kw8'; w.textContent = part; frag.appendChild(w);
        });
        n.parentNode.replaceChild(frag, n);
      });
      el.dataset.kar = '1';
    }
    return $$('.kw8', el);
  },
  prepare(id) {
    const spoken = plain(L(id)).toLowerCase();
    const els = $$(`[data-vo="${id}"]`).filter(e => e.offsetParent !== null);
    this.cur = els.map(el => {
      let from = 0;
      const ws = this.words(el).map(w => {
        const key = w.textContent.toLowerCase().replace(/[^a-z0-9':]/g, '');
        let pos = key ? spoken.indexOf(key, from) : -1;
        if (pos < 0) pos = from; else from = pos + key.length;
        return { w, f: pos / Math.max(1, spoken.length) };
      });
      return ws;
    });
    return this.cur;
  },
  at(id, frac) {
    if (!this.cur) return;
    this.cur.forEach(ws => {
      let on = null;
      ws.forEach(x => { if (x.f <= frac + 0.005) on = x; });
      ws.forEach(x => x.w.classList.toggle('speaking', x === on));
    });
  },
  start(id, audio) {
    cancelAnimationFrame(this.raf);
    if (!this.prepare(id).length) return;
    const lead = 0.12, tail = 0.15;
    const tick = () => {
      const d = audio.duration;
      if (audio.paused || !isFinite(d) || d <= 0) { if (!audio.ended) this.raf = requestAnimationFrame(tick); return; }
      this.at(id, Math.max(0, (audio.currentTime - lead) / Math.max(0.1, d - lead - tail)));
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  },
  stop() { cancelAnimationFrame(this.raf); $$('.kw8.speaking').forEach(w => w.classList.remove('speaking')); this.cur = null; }
};
const LV = id => `<span class="vo" data-vo="${id}">${L(id)}</span>`;   // text that follows its voice clip
/* captions: while the narrator is on screen, what she says shows at the bottom of the screen
   (not while the feedback sheet is up: it already shows the words) */
/* When the narrator speaks (not feedback): she comes up at the bottom left, the screen goes a little blurry,
   the part she is talking about stays sharp and highlighted, and her words show as a caption at the bottom. */
const FOCUS = {};   // lines that are about something other than the panel that shows their words
const Focus = {
  els: [],
  on(id) {
    this.off();
    let t = FOCUS[id] ? FOCUS[id]() : null;
    t = [].concat(t || []).filter(e => e && e.offsetParent !== null);
    if (!t.length) {   // the words on screen that she is reading out
      const v = $$(`#stageView [data-vo="${id}"]`).find(e => e.offsetParent !== null && !e.closest('#cap, #fb'));
      const c = v && v.closest('.instr, .lay .box, .notice-pop, .popcard, .scene-wrap');
      if (c) t = [c];
    }
    t = [...new Set(t.map(e => e.closest('.lay.place, .kw-scene') || e))];   // a picture scene keeps its cards inside: lift the whole scene
    t.forEach(e => e.classList.add('nar-focus')); this.els = t;
    document.body.classList.add('nar-talk');
  },
  off() { this.els.forEach(e => e.classList.remove('nar-focus')); this.els = []; document.body.classList.remove('nar-talk'); }
};
const Presenter = {
  el: null,
  show() {
    if (!this.el) {
      const el = document.createElement('div'); el.className = 'presenter'; el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el); this.el = el;
      if (window.VNarr) this.n = new VNarr(el, { src: 'assets/vid/narrator-v3.webm', idle: 0, mouth: NARR_MOUTH });   // the narrator video used inside the stages
    }
    // a little wave each time she comes up after a while away
    if (!this.el.classList.contains('on') && this.n && (!this.offAt || performance.now() - this.offAt > 3000)) this.n.gesture('wave', 900);
    this.el.classList.add('on');
  },
  hide() { if (this.el && this.el.classList.contains('on')) { this.el.classList.remove('on'); this.offAt = performance.now(); } }
};
const Cap = {
  show(id) {
    const el = $('#cap'); if (!el) return;
    clearTimeout(this.t);
    if ($('#stageView').hidden || !$('#modal').hidden) { this.hideNow(); return; }
    if (!$('#fb').hidden) {   // feedback: she says it too; the sheet already shows the words, so no caption and no blur
      el.classList.remove('on'); Focus.off();
      return;   // feedback: only her voice (no narrator on screen)
    }
    document.body.classList.remove('fb-nar');
    el.classList.remove('on');   // no caption bar: the opening scene shows her words under the picture
    if ($('#stBody .scene-wrap.nar-on .narr-host')) { Focus.off(); return; }   // the opening scene has its own narrator
    Focus.on(id);   // inside the stages: only her voice and the highlight (no narrator on screen)
  },
  // she stays on screen between lines that follow one another (e.g. the four steps): hide only after a short pause
  hide() { clearTimeout(this.t); this.t = setTimeout(() => this.hideNow(), 1600); },
  hideNow() { clearTimeout(this.t); const el = $('#cap'); if (el) el.classList.remove('on'); Presenter.hide(); Focus.off(); document.body.classList.remove('fb-nar'); }
};

/* ---------------- progress (stage done flags only) ---------------- */
const Store = {
  // Progress lives in memory and is saved to the platform with SAA.saveState (no browser storage).
  data: {},
  get() { return this.data; },
  set(d) { this.data = d; try { window.SAA && SAA.saveState(d); } catch (e) { /* not in the player */ } },
  done(i) { const d = this.get(); d.done = Array.from(new Set([...(d.done || []), i])); this.set(d); },
  isDone(i) { return (this.get().done || []).includes(i); },
  reset() { this.set({}); },
  // answers: one try each, kept with the progress so a reload cannot give a second try
  ans(id) { return (this.get().ans || {})[id]; },
  save(id, v) { const d = this.get(); d.ans = { ...(d.ans || {}), [id]: v }; this.set(d); }
};

/* ---------------- timer ---------------- */
const Clock = {
  // One half-ring over the time: it fills left to right as the stage's time is used up.
  t: 0, left: 0, total: 0, cb: null,
  start(sec, onEnd) { this.stop(); this.total = this.left = sec; this.cb = onEnd; $('#clock').hidden = false; $('#clock').classList.remove('paused'); this.render(); this.run(); },
  run() { $('#clock').classList.remove('paused'); this.t = setInterval(() => { this.left--; this.render(); if (this.left > 0 && this.left <= 5) Sfx.play('tick'); if (this.left <= 0) { this.stop(); const cb = this.cb; this.cb = null; if (cb) cb(); } }, 1000); },
  stop() { clearInterval(this.t); this.t = 0; },
  pause() { this.stop(); $('#clock').classList.add('paused'); },
  resume() { if (!this.t && this.left > 0 && this.cb) this.run(); },
  hide() { this.stop(); this.cb = null; $('#clock').hidden = true; },
  render() {
    const l = Math.max(0, this.left), used = 1 - l / (this.total || 1);
    $('#clockTxt').textContent = `${Math.floor(l / 60)}:${String(l % 60).padStart(2, '0')}`;
    const fill = $('#clock .lv-fill'); fill.style.strokeDasharray = '1 1'; fill.style.strokeDashoffset = String(1 - used); fill.style.opacity = used > 0.001 ? '1' : '0';
    $('#clock').classList.toggle('warn', l > 0 && l <= 30);
    $('#clock').classList.toggle('over', l <= 0);
  }
};


/* ---------------- Pause ⇄ Replay ----------------
   While a question is open the header shows Pause. Once it is answered (or the stage is finished)
   the same button turns into Replay: it starts that question (or the whole stage) again. */
const ICON_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg>';
const ICON_REPLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/></svg>';
const Replay = {
  fn: null, mode: 'pause',
  set(fn) { this.fn = fn; this.show('pause'); },          // a new question starts
  ready(fn) { if (fn) this.fn = fn; if (this.fn) this.show('replay'); Hint.off(); },   // it is answered
  show(m) {
    this.mode = m; const b = $('#pauseBtn'); if (!b) return;
    b.innerHTML = m === 'replay' ? ICON_REPLAY : ICON_PAUSE;
    b.title = m === 'replay' ? 'Try this again' : 'Pause';
    b.setAttribute('aria-label', b.title);
    b.classList.toggle('is-replay', m === 'replay');
  },
  run() { const fn = this.fn; if (!fn) return; FB.hide(); Modal.close(); Voice.stop(); Sfx.play('whoosh'); this.show('pause'); fn(); }
};


/* ---------------- Swiftee hint button ----------------
   Each question sets its own hint: Swiftee plays an animation that fits the task (reading a list, writing,
   thinking...), and tapping it shows a gentle clue in the notification and points at the key part. */
const Hint = {
  cfg: null,
  // Questions: no hint before the first try. The button stays hidden until unlock() (the 1st wrong try),
  // and then shows the same text as the 2nd-wrong hint. now = true: show at once (screens with nothing to answer).
  set(anim, text, act, now = false) {
    this.cfg = { anim, text, act };
    const b = $('#hintBtn'); b.classList.remove('used'); b.hidden = true;
    if (now) this.unlock();
  },
  unlock() {
    const c = this.cfg, b = $('#hintBtn'); if (!c || !b || !b.hidden) return;
    b.hidden = false; Swiftee.mount($('#fb .hint-sw') || $('#hintBtn .hint-sw'), c.anim); FB.align();
  },
  off() { this.cfg = null; const b = $('#hintBtn'); if (b) b.hidden = true; },
  show() {
    const c = this.cfg; if (!c) return;
    Sfx.play('pop'); $('#hintBtn').classList.add('used');
    FB.show('info', c.text, { sfx: false });
    if (c.act) c.act();
  }
};

/* ---------------- Swiftee break: after every 2 answered questions ----------------
   A short, friendly pause: Swiftee does something fun, the timer waits, and the learner taps on. */
const Break = {
  n: 0, k: 0,
  moments: [
    ['playful', 'Two down!', 'Swiftee is doing a little dance for you.'],
    ['proud', "You're on a roll!", 'Swiftee is proud of you.'],
    ['celebrating', 'Great going!', 'Take a breath, then keep going.'],
    ['love', 'Careful reading!', 'Swiftee loves how closely you look.'],
    ['happy', 'Nice work!', 'Ready for the next one?'],
    ['waving', 'Swiftee says hi!', 'Two more done. Keep going.']
  ],
  count() { return false; },   // no Swiftee break pop-ups between questions
  show(next) {
    const [anim, title, sub] = this.moments[this.k++ % this.moments.length];
    Clock.pause(); Voice.stop(); Sfx.play('celebrate');
    const el = document.createElement('div');
    el.className = 'break'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="break-card"><div class="break-sw"></div><h3>${title}</h3><p>${sub}</p><button class="btn primary" type="button">Keep going</button></div>`;
    document.body.appendChild(el);
    Swiftee.mount($('.break-sw', el), anim);
    Voice.play(`${title} ${sub}`, false);
    const go = () => { if (!el.isConnected) return; el.remove(); Voice.stop(); Clock.resume(); next(); };
    $('button', el).onclick = () => { Sfx.play('tap'); go(); };
    setTimeout(go, 2600);
    setTimeout(() => $('button', el).focus(), 50);
  }
};

/* ---------------- feedback bar ----------------
   kind: good | fix | reveal | info. ids: line ID(s) from lines.js. */
const FB = {
  show(kind, ids, opts = {}) {
    ids = [].concat(ids);
    // A small tip never replaces an answer that is waiting for its Next / Continue button.
    if (kind === 'info' && !opts.next && !$('#fb').hidden && !$('#fbNext').hidden) return;
    const fb = $('#fb');
    Cap.hide(); fb.hidden = false; fb.className = `fb ${kind}`; document.body.classList.add('notif-on');
    try { Fit.later(); } catch (e) { /* none */ }   // the panel floats over the stage; nothing is squeezed
    // sit in the free space of the header: between Back + dots (left) and Hint / Pause / Listen / timer (right)
    try {
      const vis = e => e && !e.hidden && e.offsetParent !== null;
      const leftEl = vis($('#stDots')) && $('#stDots').children.length ? $('#stDots') : $('#backBtn');
      const rightEl = [$('#hintBtn'), $('#pauseBtn')].find(vis);
      if (false && vis(leftEl) && rightEl) {   // the panel now sits at the bottom: width comes from the CSS
        // centred on the screen; as wide as the free space allows on both sides of the centre
        const mid = innerWidth / 2;
        const half = Math.min(mid - (leftEl.getBoundingClientRect().right + 14), (rightEl.getBoundingClientRect().left - 14) - mid);
        fb.style.left = '50%'; fb.style.width = `${Math.max(280, Math.min(760, half * 2))}px`;
      } else { fb.style.left = ''; fb.style.width = ''; }
    } catch (e) { /* default centring */ }
    const BADGE = {
      good: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
      fix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
      info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/></svg>' };
    BADGE.reveal = BADGE.fix;
    const TITLE = {};   // no titles: the colour and the icon already say right / not quite
    $('#fbIco').innerHTML = `<i class="fb-badge3">${BADGE[kind] || BADGE.info}</i>`;
    const sw = document.createElement('span');
    if (kind === 'fix' && ids[0] !== 'fb.fix') ids = ['fb.fix'].concat(ids);   // the title is spoken too, so the voice matches the words
    const lead = (id, i) => {   // "That's right!" / "Here it is." at the start of the line: shown as the title
      const t = L(id), m = i === 0 && /^(good|reveal)$/.test(kind) ? t.match(/^(Here it is\.|[^<.!?]{2,28}!)(\s+|$)/) : null;
      return m ? `<span class="vo" data-vo="${id}"><b class="fb-title">${m[1]}</b>${m[2]}${t.slice(m[0].length)}</span>` : LV(id);
    };
    const html = ids.map((id, i) => id === 'fb.fix' ? `<b class="fb-title">${LV(id)}</b>` : LINES[id] !== undefined ? lead(id, i) : L(id)).join(' ');
    $('#fbMsg').innerHTML = `${TITLE[kind] ? `<b class="fb-title">${TITLE[kind]}</b>` : ''}<span class="fb-text">${html}</span>`;
    const btn = $('#fbNext');
    const breakNow = opts.next && !/^Finish/.test(opts.label || '') && Break.count();
    if (opts.next) {   // no Next button: move on by itself once the message has been heard
      btn.hidden = true; Replay.ready();
      const tok = (FB.tok = (FB.tok || 0) + 1);
      whenQuiet(() => { if (FB.tok !== tok) return; FB.hide(); if (breakNow) Break.show(opts.next); else opts.next(); }, kind === 'good' ? 700 : 1400);
    }
    else { btn.hidden = true; btn.onclick = null; }
    if (opts.sfx !== false) Sfx.play(kind === 'good' ? 'correct' : kind === 'fix' ? 'wrong' : kind === 'reveal' ? 'reveal' : 'pop');
    if (opts.speak !== false) Voice.play(ids, false);
    announce(plain(html));
    fb.classList.remove('pop'); void fb.offsetWidth; fb.classList.add('pop');
    FB.align(); requestAnimationFrame(() => FB.align());
  },
  // the message starts where the stage's content starts (left edge of the instruction panel / containers)
  align() {
    const fb = $('#fb'); if (!fb || fb.hidden) return;
    const ref = [$('#instr'), $('#stBody > *')].find(e => e && !e.hidden && e.offsetParent !== null); if (!ref) { FB.lift(); return; }
    const r = ref.getBoundingClientRect(), f = fb.getBoundingClientRect();
    const sw = $('#fb .fb-sw'), hb = $('#hintBtn'), swOn = sw && hb && !hb.hidden;
    let pl = Math.max(24, r.left - f.left);
    if (swOn) { const w = sw.getBoundingClientRect().width; pl = Math.max(pl, w + 30); sw.style.setProperty('left', `${Math.max(8, pl - w - 14)}px`, 'important'); }
    fb.style.setProperty('padding-left', `${pl}px`, 'important');
    fb.style.setProperty('padding-right', `${Math.max(24, f.right - r.right)}px`, 'important');
    FB.lift();
  },
  lift() {
    const fb = $('#fb'); if (!fb || fb.hidden) return;
    document.body.style.setProperty('--fbLift', `${Math.max(0, Math.round(innerHeight - fb.getBoundingClientRect().top))}px`);
  },
  hide() { $('#fb').hidden = true; document.body.classList.remove('notif-on'); try { Fit.later(); } catch (e) { /* none */ } }
};

/* ---------------- modal ---------------- */
const Modal = {
  open({ title, text, img = '', pauseIcon = false, swiftee = '', buttons }) {
    $('#modalTitle').textContent = title; $('#modalText').innerHTML = text;
    $('#modalText').hidden = !text;
    $('#modalArt').innerHTML = img ? `<img src="${IMG}${img}" alt="">` : pauseIcon ? '<span class="mi pause"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.3"/><rect x="13.5" y="5" width="4" height="14" rx="1.3"/></svg></span>' : '';
    if (swiftee) { $('#modalArt').innerHTML = '<span class="modal-sw"></span>'; Swiftee.mount($('#modalArt .modal-sw'), swiftee); }   // Swiftee cheers instead of a picture
    const box = $('#modalBtns'); box.innerHTML = '';
    buttons.forEach(b => { const el = document.createElement('button'); el.type = 'button'; el.className = `btn ${b.kind || 'primary'}`; el.textContent = b.label; el.onclick = () => { Modal.close(); Sfx.play('tap'); b.go(); }; box.appendChild(el); });
    $('#modal').hidden = false; setTimeout(() => box.lastChild && box.lastChild.focus(), 50);
  },
  close() { $('#modal').hidden = true; }
};

// time up: a gentle note, nothing is lost — the learner keeps their answers and finishes the stage
function timeUp() {
  Sfx.play('timeup');
  Modal.open({ title: 'Time is up', text: 'You can still finish this step.', img: '../icons/hourglass.svg', buttons: [{ label: 'Keep going', go: () => {} }] });
}

function dots(n, at) {
  $('#stDots').innerHTML = n ? Array.from({ length: n }, (_, i) => `<i class="${i < at ? 'ok' : i === at ? 'cur' : ''}"></i>`).join('') : '';
  $('#stDots').hidden = !n;
}
const narrate = ids => Voice.play(ids);
const readBtn = () => '';   // one speaker button only: the one in the stage header plays the current line
document.addEventListener('click', e => { const b = e.target.closest('.read-btn'); if (b) { e.stopPropagation(); Voice.play(b.dataset.vo.split(','), false); } });

/* A tap-one-option question with the shared hint rule:
   Hint ladder (3 choices): 1st wrong: that option's line + hint() (a glow); 2nd wrong: the answer with the reason, and move on.
   A wrong option is greyed out, so it can't be tapped again. */
function choice(host, { q, options, right, reveal, hint, onDone, nextLabel = 'Continue', big = false, speak = true, keep = false }) {
  const wrap = document.createElement('div');
  wrap.className = 'choice' + (big ? ' big' : '');
  wrap.innerHTML = `<div class="opts"></div>`;
  if (q) Instr.set(LV(q));
  const box = $('.opts', wrap);
  let tries = 0, over = false;
  (keep ? options : shuffle(options)).forEach(o => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'opt' + (o.img ? ' has-pic' : ''); b.innerHTML = (o.h || esc(o.t)) + (o.img ? `<img class="opt-pic" src="${IMG}${o.img}" alt="">` : ''); b.dataset.ok = o.ok ? '1' : '';
    b.onclick = () => {
      if (over || b.disabled) return;
      if (o.ok) {
        over = true; b.classList.add('right'); $$('.opt', box).forEach(x => { x.disabled = true; });
        FB.show('good', right, { next: onDone, label: nextLabel });
      } else {
        tries++; b.classList.add('wrong'); b.disabled = true; wobble(b); setTimeout(() => b.classList.add('out'), 650);
        Hint.unlock();
        if (tries >= 2) {
          over = true; $$('.opt', box).forEach(x => { x.disabled = true; });
          const r = $('.opt[data-ok="1"]', box); if (r) r.classList.add('reveal');
          FB.show('reveal', reveal, { next: onDone, label: nextLabel });
        } else { FB.show('fix', o.w); if (hint) hint(); }
      }
    };
    box.appendChild(b);
  });
  host.appendChild(wrap);
  sweep(wrap);
  if (q && speak) Voice.play(q);
  return wrap;
}
function attention(el) { if (el) sweep(el); }
/* a blue highlight passes over each answer option in turn, so the learner sees where to tap */
function sweep(root) {
  if (!root) return;
  $$('.opt', root).forEach((o, i) => { o.classList.remove('sweep'); void o.offsetWidth; o.style.setProperty('--d', `${0.45 + i * 0.4}s`); o.classList.add('sweep'); });
}
function wobble(el) { el.classList.remove('wob'); void el.offsetWidth; el.classList.add('wob'); }
function pulse(el) { if (!el) return; el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }
const pulseKw = root => $$('.kw', root).forEach(pulse);

const GlossPop = { close() {} };

/* a picture of the place, with the board on top of it */
const scene = (img, inner, cls = '') => `<div class="board-scene ${cls}" style="background-image:url('${IMG}${img}')">${inner}</div>`;

/* no drag ghosts of text or pictures */
document.addEventListener('dragstart', e => e.preventDefault());

/* ---------------- content standards (team, Dec 2026) ----------------
   1 · everything sits in containers · 2 · the instruction panel is its own container at the top, never merged
   3 · containers resize to the content · 4 · left = what the learner looks at, right = where they answer
   5 · 120 px side margins; content shrinks inside them · 6 · no Next button: a correct answer moves on by itself */
const Instr = {
  set(html) { const el = $('#instr'); if (!el) return; $('#instrText').innerHTML = html; el.hidden = false; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); Fit.later(); },
  clear() { const el = $('#instr'); if (el) { el.hidden = true; $('#instrText').innerHTML = ''; } }
};
// left (visual) and right (answer) containers under the instruction panel
const lay = (left, right, cls = '') => `<div class="lay ${cls}"><section class="box lay-l" id="layL">${left}</section><section class="box lay-r" id="layR">${right}</section></div>`;
// once the voice is quiet (or after `wait` ms if it never starts), run fn
// is the voice still going? A clip that has stopped moving for 4 s, or a speech voice running far past the length of
// its line (Chrome's speech can hang and never say it ended), counts as finished, so a screen never waits for ever
const VoiceWatch = { src: '', t: -1, at: 0 };
function voiceBusy() {
  try {
    if (Voice.pending) return typeof Motion !== 'undefined' && !!Motion.busy;   // held until the stage title screen has gone
    const a = Voice.audio, now = Date.now();
    if (!a.paused && !a.ended) {
      if (a.src !== VoiceWatch.src || a.currentTime !== VoiceWatch.t) { VoiceWatch.src = a.src; VoiceWatch.t = a.currentTime; VoiceWatch.at = now; }
      return now - VoiceWatch.at < 4000;
    }
    if (window.speechSynthesis && speechSynthesis.speaking) return now - (Voice.ttsAt || 0) < (Voice.ttsMax || 0);
    return false;
  } catch (e) { return false; }
}
/* lip-sync for the narrator: while the voice plays, the mouth flips between closed, half open and open */
/* the course narrator, small, bottom-left, shown whenever she speaks (lip-sync, blinks, nods: js/narrator.js) */
const NarChip = { el: null, attach() {}, detach() {} };
function whenQuiet(fn, after = 900) {
  let quiet = 0, t0 = Date.now();
  const busy = voiceBusy;
  const tick = () => {
    if (!document.body.contains($('#stBody'))) return;
    quiet = busy() ? 0 : quiet + 1;
    if ((quiet >= 3 && Date.now() - t0 > 600) || Date.now() - t0 > 20000) setTimeout(fn, after); else setTimeout(tick, 200);
  };
  setTimeout(tick, 250);
}
const ICON_SPEAKER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const ICON_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';
const actHint = html => `<p class="act-hint">${html}</p>`;
const qn = (n, of, html) => `<span class="qn">${n} of ${of}</span> ${html}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const at = k => { App.part = k; if (window.S5Nav) S5Nav.sync(); };
