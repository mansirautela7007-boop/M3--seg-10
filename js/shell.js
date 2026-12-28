/* Segment 10 · app shell (stage openings, roadmap, screen fit, navigation), carried over from the Segment 5 app. */
/* narrator-v3.webm, one digit per frame (24 fps): 1 = her mouth is closed in that frame (measured from the video) */
const NARR_MOUTH = '111111111111111111111111100000000000001110000001000000000000000000011000000001111111110000001111000000000000000000000000000000000000000000000000000110000000000011111111111000011100000000000000';
function introScene(S, I, i, then) {
  S.body.innerHTML = `<div class="scene-wrap nar-on intro"><div class="scene-frame">
      <div class="nar-card${I.swiftee ? ' sw-card' : ''}" aria-hidden="true">${I.swiftee ? '<span class="intro-sw"></span>' : '<div class="narr-host"></div>'}</div>
      <div class="photo${I.contain ? ' contain' : ''}">${pic(I.img, I.alt, "bg")}</div>
      <p class="intro-say">${LV(I.line)}</p>
    </div></div>`;
  Instr.clear(); Hint.off(); dots(0);
  const live = () => App.cur === i && $('#stBody .scene-wrap.intro');
  // she stands on the bottom edge of the screen, big: her card runs from the top of the picture down to the bottom of the stage
  const pin = () => {
    const w = $('#stBody .scene-wrap.intro'), f = w && $('.scene-frame', w), c = w && $('.nar-card', w), sv = $('#stageView');
    if (!c || !w.classList.contains('nar-on')) return;
    // fixed to the screen, so it never makes the stage look too tall (no shrinking)
    const fr = f.getBoundingClientRect(), svr = sv.getBoundingClientRect();
    if (I.swiftee) return;   // Swiftee (6.1) is placed by CSS: bottom-left of the frame
    if (matchMedia('(max-width: 700px)').matches) {   // phones: she stands under her words, centred (CSS places her card)
      ['position', 'left', 'width', 'top', 'bottom', 'height'].forEach(p => c.style.removeProperty(p));
      const host = $('.narr-host', c);
      if (host) Object.entries({ position: 'absolute', width: '206px', height: '180px', left: '50%', right: 'auto', bottom: '0px', top: 'auto', translate: '-50% 0', 'aspect-ratio': 'auto' })
        .forEach(([p, v]) => host.style.setProperty(p, v, 'important'));
      return;
    }
    Object.assign(c.style, { position: 'fixed', left: `${fr.left - fr.width * .15}px`, width: `${fr.width * .44}px`, top: `${fr.top - fr.height * .02}px`, bottom: `${innerHeight - svr.bottom}px`, height: 'auto' });
    // the wide narrator video (her hands reach out to the side): size it so her body stays on screen at the left
    // and her furthest hand stops just before the picture — never over it
    const host = $('.narr-host', c), ph = $('.photo', w);
    if (host && ph && host.querySelector('video')) {
      const cr = c.getBoundingClientRect(), k = (cr.width / (c.offsetWidth || 1)) || 1, pr = ph.getBoundingClientRect();
      const AR = 772 / 672, right = pr.left - 14;              // screen px
      let W = Math.min((right - Math.max(12, svr.left + 8)) / .74, AR * cr.height * .86);
      W = Math.max(200, W);
      Object.entries({ position: 'absolute', width: `${W / k}px`, height: `${W / AR / k}px`, left: `${(right - W - cr.left) / k}px`, right: 'auto', bottom: '0px', top: 'auto', translate: 'none', 'aspect-ratio': 'auto' })
        .forEach(([p, v]) => host.style.setProperty(p, v, 'important'));
    }
  };
  requestAnimationFrame(pin); setTimeout(pin, 300); addEventListener('resize', pin);
  const swEl = I.swiftee && $('#stBody .intro-sw');
  if (swEl && typeof Swiftee !== 'undefined') { Swiftee.mount(swEl, 'flapping'); setTimeout(() => { if (live() && !swEl.closest('.grow')) Swiftee.mount(swEl, 'waving', 'talking'); }, 1100); }   // she flies in from the left, waves, then talks
  const nr = !I.swiftee && window.VNarr ? new VNarr($('#stBody .narr-host'), { src: 'assets/vid/narrator-v3.webm', idle: 0, mouth: NARR_MOUTH }) : null;
  Voice.play(I.line);
  if (nr) { const at = (ms, g, len) => setTimeout(() => { if (live() && $('#stBody .scene-wrap.nar-on')) nr.gesture(g, len); }, ms); at(150, 'wave', 1000); at(1900, 'point', 1700); at(4300, 'palm', 1300); }
  // her words under the picture: one sentence at a time, the next one when she starts saying it
  const say = $('#stBody .intro-say');
  let sents = null;
  const sub = setInterval(() => {
    if (!live()) { clearInterval(sub); return; }
    const ws = $$('.kw8', say); if (!ws.length) return;
    if (!sents) { let k = 0; sents = ws.map(w => { const s = k; if (/[.?!]['’”]?$/.test(w.textContent)) k++; return s; }); say.classList.add('one-line'); }
    const on = ws.findIndex(w => w.classList.contains('speaking'));
    const cur = on < 0 ? (say.dataset.s ? +say.dataset.s : 0) : sents[on];
    say.dataset.s = cur;
    ws.forEach((w, i) => w.classList.toggle('off', sents[i] !== cur));
  }, 80);
  let gone = false;
  const grow = fast => {
    if (gone || !live()) return; gone = true;
    if (swEl && typeof Swiftee !== 'undefined') Swiftee.mount(swEl, 'happy');
    const w = $('#stBody .scene-wrap.intro'); w.classList.add('grow'); w.classList.remove('nar-on');   // the picture zooms to full width
    setTimeout(() => { if (live()) { Sfx.play('zoom'); then(); } }, fast ? 700 : 1900);
  };
  whenQuiet(() => grow(), 300);
}

/* ---------------- drag (pointer events, works with touch) ---------------- */
function dragify(el, { tap, drop }) {
  let sx = 0, sy = 0, moved = false, on = false, k = 1;   // k: the zoom the card is drawn at (Fit / big screens), so it stays under the finger
  el.addEventListener('pointerdown', e => {
    if (el.classList.contains('placed') || e.button > 0) return;
    on = true; moved = false; sx = e.clientX; sy = e.clientY; el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!on) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 6) { moved = true; el.classList.add('dragging'); Sfx.play('pickup'); }
    if (moved) { el.style.transform = `translate(${dx / k}px, ${dy / k}px) rotate(${Math.max(-6, Math.min(6, dx / 40))}deg)`; $$('.bin, .sg-target:not(.ok)').forEach(b => { const r = b.getBoundingClientRect(); b.classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); }); }
  });
  const end = e => {
    if (!on) return; on = false;
    $$('.bin, .sg-target').forEach(b => b.classList.remove('over'));
    el.classList.remove('dragging'); el.style.transform = '';
    if (!moved) { tap(); return; }
    el.style.pointerEvents = 'none';
    drop(e.clientX, e.clientY);
    el.style.pointerEvents = '';
  };
  el.addEventListener('pointerup', end);
  const reset = () => { if (!on) return; on = false; $$('.bin, .sg-target').forEach(b => b.classList.remove('over')); el.classList.remove('dragging'); el.style.transform = ''; };
  el.addEventListener('pointercancel', reset);
  el.addEventListener('lostpointercapture', () => setTimeout(reset, 0));   // never left floating
}

/* ---------------- roadmap line (same as the Speech and Text tools) ----------------
   Pick a stage: the line travels to it (a glowing head leads the way) and the dot lights up when it arrives. */
const Roadmap = {
  len: null, full: '', raf: 0,
  draw(instant) {
    const svg = $('#rmLine'), nav = $('#roadmap'); if (!svg || !nav.offsetParent) return;
    if (instant) this.len = null;
    const R = nav.getBoundingClientRect(), T = $('#rmTitle').getBoundingClientRect();
    const zz = parseFloat(getComputedStyle(nav.closest('.home-wrap') || nav).zoom) || 1;   // big screens: the home is zoomed, the drawing is in unzoomed units
    const dots = $$('.rm-dot', nav).map(d => { const r = d.getBoundingClientRect(); return { x: Math.round((r.left + r.width / 2 - R.left) / zz), y: Math.round((r.top + r.height / 2 - R.top) / zz), r: d.offsetWidth / 2 }; });
    if (!dots.length) return;
    const steps = $$('.rm-step', nav);
    let sel = steps.findIndex(li => li.classList.contains('sel')); if (sel < 0) sel = 0;
    const pad = parseFloat(getComputedStyle($('#rmTitle')).paddingLeft) || 0;
    const lx = dots[0].x, x0 = 3, r = 22, g = 5;
    const y0 = Math.round(T.top - R.top + 20), y1 = Math.round(T.bottom - R.top + 24), sx = Math.round(T.left - R.left + pad - 8);
    const bracket = true   // no curve from the title: the line starts at the first stage
      ? `M${lx} ${dots[0].y}`
      : nav.classList.contains('mid')
      ? `M${lx} ${Math.round(T.bottom - R.top + 12)} V${dots[0].y - dots[0].r - g}`   // the line in the middle, from under 'Your 6 stages'
      : `M${sx} ${y0} H${x0 + r} Q${x0} ${y0} ${x0} ${y0 + r} V${y1 - r} Q${x0} ${y1} ${x0 + r} ${y1} H${lx - r} Q${lx} ${y1} ${lx} ${y1 + r} V${dots[0].y - dots[0].r - g}`;
    let full = bracket;
    for (let i = 1; i < dots.length; i++) full += ` V${dots[i].y}`;
    const last = dots[dots.length - 1];
    svg.setAttribute('viewBox', `0 0 ${R.width / zz} ${R.height / zz}`);
    if (!svg.querySelector('.blue')) svg.innerHTML = '<defs><linearGradient id="rmFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dce2"/><stop offset="1" stop-color="#d9dce2" stop-opacity="0"/></linearGradient></defs><path class="grey"/><path class="tail" stroke="url(#rmFade)"/><path class="blue"/><circle class="head" r="6"/>';
    const blue = svg.querySelector('.blue'), head = svg.querySelector('.head');
    svg.querySelector('.grey').setAttribute('d', full);
    svg.querySelector('.tail').setAttribute('d', `M${lx} ${last.y} V${last.y + 70}`);
    blue.setAttribute('d', full);
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    probe.setAttribute('d', bracket + dots.slice(1, sel + 1).map(d => ` V${d.y}`).join('') + (sel === 0 ? ` V${dots[0].y}` : '')); svg.appendChild(probe);
    const total = blue.getTotalLength(), target = probe.getTotalLength(); probe.remove();
    blue.style.strokeDasharray = `${total} ${total}`;
    // Swiftee rides the line instead of a dot: flapping while it travels, blinking when it lands
    let bird = $('.rm-swiftee', nav);
    if (!bird) { bird = document.createElement('div'); bird.className = 'rm-swiftee'; bird.setAttribute('aria-hidden', 'true'); nav.appendChild(bird); }
    const set = len => { blue.style.strokeDashoffset = total - len; const p = blue.getPointAtLength(len); head.setAttribute('cx', p.x); head.setAttribute('cy', p.y); bird.style.transform = `translate(${p.x}px, ${p.y}px)`; };
    const arrive = () => { steps.forEach((li, i) => li.classList.toggle('lit', i === sel)); head.classList.remove('on'); Swiftee.mount(bird, 'blinking'); };
    cancelAnimationFrame(this.raf);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.len === null || this.full !== full || reduced || Math.abs(target - this.len) < 1) { this.len = target; this.full = full; set(target); arrive(); return; }
    const from = this.len, dist = Math.abs(target - from), dur = Math.min(950, Math.max(420, dist * 2.6)), t0 = performance.now();
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    steps.forEach(li => li.classList.remove('lit'));
    head.classList.add('on'); Swiftee.mount(bird, 'flapping');
    const tick = now => {
      const k = Math.min(1, (now - t0) / dur), cur = from + (target - from) * ease(k);
      this.len = cur; set(cur);
      if (k < 1) this.raf = requestAnimationFrame(tick); else arrive();
    };
    this.raf = requestAnimationFrame(tick);
  }
};


/* ---------------- fit: every stage screen fits the window (nothing cut at the bottom) ----------------
   If a screen's content is taller than the space (small window, long text), it is scaled down a little
   (never below 70%) until nothing is clipped. Runs after every screen change and on resize. */
/* Big screens: everything grows with the screen (1280×720 is the design size), up to 1.6×. Sets --uz for the CSS. */
const UZ = {
  get() { const z = Math.min(innerWidth / 1280, innerHeight / 720); return z < 1.08 ? 1 : Math.min(1.6, Math.round(z * 100) / 100); },
  set() { const z = this.get(); document.documentElement.style.setProperty('--uz', z); document.body.classList.toggle('uz', z > 1); }
};
UZ.set(); addEventListener('resize', () => { UZ.set(); try { FB.align(); } catch (e) { /* not ready */ } });
/* One gap everywhere (20px, growing on big screens): from the stage title row (its buttons and title, not the taller
   timer arc) to the instruction panel, from the panel to the content, and from the title row to the content when there
   is no panel. The title row's own height changes with the screen, so its bottom margin is measured, not fixed. */
const Space = {
  GAP: 20,
  fix() {
    const head = $('.stage-head'); if (!head || $('#stageView').hidden) return;
    const uz = UZ.get(), g = this.GAP * uz;
    const vis = Math.max(...['#backBtn', '#stName', '#pauseBtn', '#speakBtn'].map(sel => { const e = $(sel); return e && e.getClientRects().length ? e.getBoundingClientRect().bottom : 0; }));
    if (!vis) return;
    head.style.setProperty('margin-bottom', `${((vis + g - head.getBoundingClientRect().bottom) / uz).toFixed(2)}px`, 'important');
  }
};
const Fit = {
  raf: 0,
  clipped(root) {
    const host = $('#stBody');
    if (host.scrollHeight > host.clientHeight + 2) return true;
    if (root.scrollHeight > root.clientHeight + 2) return true;   // the screen itself runs past the bottom
    for (const b of root.querySelectorAll('.lay > .box')) {   // a card whose content runs past its edge; a picture's caption hangs under it on purpose, so only the caption's place is checked
      const cap = b.querySelector('.pic-card figcaption');
      if (cap ? cap.getBoundingClientRect().bottom > host.getBoundingClientRect().bottom + 2 : !b.querySelector('.pic-card') && b.scrollHeight > b.clientHeight + 2) return true;
      const end = b.lastElementChild; if (!cap && end && !end.matches('.pic-card') && end.getBoundingClientRect().bottom > b.getBoundingClientRect().bottom - 8) return true;   // content that eats the card's bottom margin
    }
    for (const b of root.querySelectorAll('.paper')) if (b.scrollHeight > b.clientHeight + 2) return true;   // a notice or table that runs into its card's edge
    // content centred in the stage can also spill out at the top (over the title) — scrollHeight does not see that
    const hr = host.getBoundingClientRect();
    for (const k of host.children) for (const el of [k, ...k.children]) {
      const r = el.getBoundingClientRect();
      if (r.height && (r.top < hr.top - 2 || r.bottom > hr.bottom + 2)) return true;
    }
    for (const el of root.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || el.tagName === 'TEXTAREA' || el.classList.contains('sr-only') || el.closest('.photo, .nar-card, .kw-scene, .passage, .gloss, .res-list')) continue;   // a picture crops its own contents on purpose; the passage and glossary scroll
      if ((cs.overflowY !== 'visible' || cs.overflowX === 'hidden') && el.scrollHeight > el.clientHeight + 2) return true;
    }
    return false;
  },
  run() {
    const host = $('#stBody'); if (!host || $('#stageView').hidden) return;
    if (matchMedia('(max-width: 700px)').matches) { [...host.children].forEach(k => { k.style.zoom = ''; }); return; }
    Space.fix();
    host.style.setProperty('--bodyH', `${host.clientHeight}px`);
    const kids = [...host.children]; if (!kids.length) return;
    // big screens (full screen on a monitor): start larger, then shrink only if something gets cut
    // (the Segment 5 picture screens size themselves to the screen already, so they start at their own size)
    let z = kids.some(k => k.matches('.scene-wrap.s5')) ? 1 : UZ.get();
    kids.forEach(k => { k.style.zoom = z === 1 ? '' : z; });
    while (this.clipped(host) && z > 0.62) { z = Math.round((z - 0.04) * 100) / 100; kids.forEach(k => { k.style.zoom = z; }); }
  },
  later() { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => requestAnimationFrame(() => this.run())); }
};
new MutationObserver(() => Fit.later()).observe(document.getElementById('stBody'), { childList: true, subtree: true });
addEventListener('resize', () => Fit.later());
document.fonts && document.fonts.ready.then(() => Fit.later());

/* ---------------- app shell ---------------- */
const App = {
  cur: -1,
  // one by one: a stage opens when the one before it is done (?review opens all of them, for checking)
  // LOCK_STAGES = true: a stage opens only when the one before it is done (?review always opens all)
  canOpen(i) { return this.unlocked(i) && (REVIEW || !Store.isDone(i) || !!STAGES[i].again); },   // a finished step of the test cannot be taken again
  unlocked(i) { return !LOCK_STAGES || REVIEW || i === 0 || Store.isDone(i - 1); },
  sel: null,
  renderPath() {
    const done = STAGES.filter((_, i) => Store.isDone(i)).length;
    $('#topProg em').textContent = `${done} of ${STAGES.length} done`;
    $('#segBars').innerHTML = STAGES.map((_, i) => `<i class="${Store.isDone(i) ? 'on' : ''}"></i>`).join('');
    const nextI = STAGES.findIndex((_, i) => !Store.isDone(i));
    if (this.sel === null) this.sel = nextI < 0 ? 0 : nextI;
    $('#rmSteps').innerHTML = STAGES.map((s, i) => {
      const st = Store.isDone(i) ? 'done' : this.unlocked(i) ? 'open' : 'locked';
      return `<li class="rm-step ${st}" style="--i:${i}"><button type="button" data-pick="${i}">
        <span class="rm-num">${i + 1}</span><span class="rm-dot"></span>
        <span class="rm-txt"><b>${s.name}</b><small>${s.kind} · ${s.time}${i === nextI ? ' · <span class="rm-here">Up next</span>' : st === 'locked' ? ' · Locked' : ''}</small></span>
      </button></li>`;
    }).join('');
    Roadmap.len = null;
    $$('.jump-select').forEach(sel => Jump.fill(sel));   // locked stages can't be jumped to
    this.pick(this.sel, true);
    clearTimeout(this.settle); this.settle = setTimeout(() => Roadmap.draw(true), 1200);   // the rows slide in: place Swiftee again once they stand still
  },
  pick(i, instant) {
    this.sel = i;
    $$('#rmSteps .rm-step').forEach((li, k) => { li.classList.toggle('sel', k === i); li.firstElementChild.setAttribute('aria-pressed', String(k === i)); });
    this.overview(i);
    requestAnimationFrame(() => Roadmap.draw(instant));
  },
  overview(i) {
    const s = STAGES[i], done = Store.isDone(i), open = this.unlocked(i);
    const nextI = STAGES.findIndex((_, k) => !Store.isDone(k));
    const pill = done ? '<span class="ov-pill done">Done</span>' : !open ? '<span class="ov-pill">Locked</span>' : i === nextI ? '<span class="ov-pill next">Up next</span>' : '<span class="ov-pill">New</span>';
    const box = $('#overview');
    box.style.setProperty('--c', s.color);
    box.innerHTML = `<div class="ov-in">
      <div class="ov-main">
        <h3 class="ov-title">${s.name}</h3>
        <div class="ov-body"><p class="ov-short">${s.blurb}</p>
          <div class="ov-chips">${s.chips.map(c => `<span>${c}</span>`).join('')}</div></div>
        <div class="ov-act"><div class="ov-stats">${s.stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
        <div class="ov-foot">${done && !this.canOpen(i) ? `<p class="ov-lock"><span>You have finished this step.</span></p>` : open ? `<button class="ov-go" type="button" id="ovGo">${done ? (s.againLabel && !REVIEW ? s.againLabel : 'Open') : STAGES[i].started && STAGES[i].started() ? 'Continue' : 'Start'}</button>` : `<p class="ov-lock">${NOTO('lock')}<span>Finish <b>${STAGES[i - 1].name}</b> first.</span></p>`}</div></div>
      </div>
      <div class="ov-art" aria-hidden="true"><i class="ov-ring r1"></i><i class="ov-ring r2"></i><span class="ov-ico"><img src="assets/icons/${s.icon}" alt=""></span></div>
    </div>`;
    const go = $('#ovGo'); if (go) go.onclick = () => { Sfx.play('tap'); this.open(i); };
  },
  home() {
    Clock.hide(); Voice.stop(); Cap.hideNow(); FB.hide(); Modal.close(); Instr.clear();
    if (this.sel !== null && Store.isDone(this.sel)) this.sel = null;
    this.cur = -1; $('#stageView').hidden = true; document.body.classList.remove('in-stage'); $('#pathView').hidden = false;
    this.renderPath(); window.scrollTo(0, 0);
  },
  open(i, part = 0) {
    this.sel = i;
    this.cur = i; Voice.stop(); FB.hide(); Modal.close(); Voice.last = [];
    $$('.break').forEach(b => b.remove()); Clock.hide();
    $('#pathView').hidden = true; $('#stageView').hidden = false; document.body.classList.add('in-stage');
    const s = STAGES[i];
    $('#stName').textContent = s.name;
    $('#stIcon').src = 'assets/icons/' + s.icon;
    const body = $('#stBody'); body.innerHTML = ''; body.className = `stage-body s${i + 1}`;
    Replay.set(() => this.open(i)); Hint.off(); Instr.clear();
    this.S = { body, part, restart: () => this.open(i), done: () => this.finish(i) };
    this.part = part; if (window.S5Nav) S5Nav.sync();
    Jump.sync(i, part);
    if (!part && INTROS[i] && !(STAGES[i].started && STAGES[i].started())) introScene(this.S, INTROS[i], i, () => s.run(this.S));
    else s.run(this.S);
    window.scrollTo(0, 0);
  },
finish(i) {
    Clock.hide(); Store.done(i); FB.hide(); Sfx.play('complete');
    if (i === STAGES.length - 1) { try { if (window.SAA && !App.completed) { App.completed = true; SAA.complete(); } } catch (e) { /* not in the player */ } endOfTest(); return; }
    Modal.open({ title: 'Step done', text: `${STAGES[i].name} · Next: ${STAGES[i + 1].name}`, swiftee: 'happy', buttons: [] });
    const nx = i + 1; setTimeout(() => { if (!$('#modal').hidden && App.cur === i) { Modal.close(); this.open(nx); } }, 2200);
  }
};

/* ---------------- wire up ---------------- */
// the Hint button (Swiftee) lives in the bottom feedback bar, not in the header
{ const hb = $('#hintBtn'), fb = $('#fb'); if (hb && fb) { fb.appendChild(hb); const sw = $('.hint-sw', hb); if (sw) { sw.classList.add('fb-sw'); sw.title = 'Get a hint'; sw.setAttribute('role', 'button'); sw.tabIndex = 0; sw.onclick = () => Hint.show(); sw.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); Hint.show(); } }; fb.appendChild(sw); } } }   // no Hint button: tap Swiftee (left of the message) for the hint
$('#backBtn').onclick = () => App.home();   // (hidden: the top bar has Back)
$('#speakBtn').onclick = () => Voice.replay();
$('#hintBtn').onclick = () => Hint.show();
/* ---------------- Jump to: a native drop-down with every stage and its parts ---------------- */
const Jump = {
  fill(sel) {
    sel.innerHTML = '<option value="" disabled selected>Jump to…</option>' + STAGES.map((st, i) =>
      `<optgroup label="${i + 1}. ${esc(st.name)}${App.unlocked(i) ? '' : ' (locked)'}" ${App.unlocked(i) ? '' : 'disabled'}>${JUMP_PARTS[i].map((p, k) => `<option value="${i}:${k}">${esc(p)}</option>`).join('')}</optgroup>`).join('');
  },
  sync() { /* the menu is an icon now: nothing to show */ },
  go(v) { if (!v) return; const [i, k] = v.split(':').map(Number); if (!App.unlocked(i)) return; Sfx.play('whoosh'); App.open(i, k); }
};
$$('.jump-select').forEach(sel => { Jump.fill(sel); sel.onchange = () => { const v = sel.value; sel.value = ''; Jump.go(v); }; });   // reset, so any part can be picked again


/* ---------------- screen animations ----------------
   1. Opening a stage (or going back to the roadmap): glass stripes sweep across, the stage name shows through
      them, and the stripes sweep away to show the new screen.
   2. Every new screen inside a stage: its cards, boards and options rise in one after another. */
const Motion = {
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  busy: false,
  // the black screen from the Speech and Text tools: black grows in a circle from where you tapped,
  // the stage's name shows, then the black lifts away upwards
  tapX: innerWidth / 2, tapY: innerHeight / 2,
  async stripes(label, title, swap) {
    if (this.reduce || this.busy) { swap(); return; }
    this.busy = true;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const x = this.tapX, y = this.tapY;
    const el = document.createElement('div');
    el.className = 'sc-cover'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="sc-in"><p class="sc-k">${esc(label)}</p><p class="sc-t">${esc(title)}</p></div>`;
    document.body.appendChild(el);
    const far = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 24;
    const inner = el.firstElementChild; inner.style.opacity = 0;
    Sfx.play('whoosh');
    await el.animate([{ clipPath: `circle(24px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }],
      { duration: 550, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' }).finished.catch(() => {});
    inner.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    try { swap(); } catch (e) { console.error(e); }
    await wait(1300);
    inner.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-28px)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
    await el.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 650, delay: 60, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' }).finished.catch(() => {});
    el.remove(); this.busy = false;
    if (Voice.pending) { const [ids, keep] = Voice.pending; Voice.pending = null; Voice.play(ids, keep); }   // the held voice starts now
  },
  // the parts of a screen that rise in, in reading order
  BLOCK: '.two-col > div, .center-card .popcard, .scene-wrap:not(.s5) > .photo, .qflow > .q-card, .swipe > *, .plan-wrap > *, .col-task > *, .choice .opts .opt, .steps li, .pw-grid .pw, #checks .choice > .task',
  rise(els) {
    if (this.reduce) return;
    els = [...new Set(els)].filter(e => e.isConnected && e.getClientRects().length).slice(0, 16);
    els.forEach((e, k) => e.animate([{ opacity: 0, scale: '.96', filter: 'blur(4px)' }, { opacity: 1, scale: '1', filter: 'blur(0)' }],
      { duration: 700, delay: 80 + k * 70, easing: 'cubic-bezier(.28,.11,.32,1)', fill: 'backwards' }));
  },
  watch(root, sel) {
    new MutationObserver(ms => {
      const els = [];
      ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.matches(sel)) els.push(n); els.push(...n.querySelectorAll(sel)); }));
      if (els.length) this.rise(els);
    }).observe(root, { childList: true, subtree: true });
  }
};
document.addEventListener('pointerdown', e => { Motion.tapX = e.clientX; Motion.tapY = e.clientY; }, true);
Motion.watch($('#stBody'), Motion.BLOCK);
// story scenes: the picture shows first; the pop-up comes in 1 second after the picture is on screen (after any stage transition)
new MutationObserver(() => {
  const pop = $('#stBody .scene-pop:not(.wait)'); if (!pop) return;
  pop.classList.add('wait');
  const go = () => { if (!pop.isConnected) return; if (Motion.busy) { setTimeout(go, 120); return; } setTimeout(() => pop.isConnected && pop.classList.add('show'), 1000); };
  go();
}).observe($('#stBody'), { childList: true, subtree: true });
// story scenes fill the screen: mark the page while one is showing
new MutationObserver(() => document.body.classList.toggle('scene-full', !!$('#stBody .scene-wrap') && !$('#stageView').hidden)).observe($('#stBody'), { childList: true });
new MutationObserver(() => document.body.classList.toggle('scene-full', !!$('#stBody .scene-wrap') && !$('#stageView').hidden)).observe($('#stageView'), { attributes: true, attributeFilter: ['hidden'] });
Motion.watch($('#overview'), '.ov-title, .ov-body, .ov-stats > div, .ov-foot, .ov-art');
// stage name stripes when a stage opens (not when the same stage restarts) and on the way back to the roadmap
App._open = App.open; App._home = App.home;
App.open = function (i, part = 0) {
  if (!REVIEW && Store.isDone(i) && STAGES[i].reopen) return STAGES[i].reopen();   // the test is over: only the answers can be saved again
  const fresh = this.cur !== i || $('#stageView').hidden;
  if (!fresh) return this._open(i, part);
  Motion.stripes(`${STAGES[i].kind} · Step ${i + 1} of ${STAGES.length}`, STAGES[i].name, () => this._open(i, part));
};
App.home = function () {
  if (this.cur < 0) return this._home();
  Clock.hide(); Voice.stop();
  Motion.stripes('Segment 10', 'Module 3 Assessment', () => this._home());
};

/* Pause: stops the timer and the voice until the learner resumes */
const pauseStage = () => {
  if (App.cur < 0 || !$('#modal').hidden || document.body.classList.contains('recording')) return;
  const a = Voice.audio, mid = !a.paused && !a.ended;   // the audio stops where it is and goes on from there: a pause never gives an extra play
  App.paused = true; Clock.pause(); a.pause(); Sfx.play('tap');
  const on = () => { App.paused = false; };
  Modal.open({ title: 'Paused', text: 'Take a break. The timer is stopped.', pauseIcon: true,
    buttons: [{ label: 'Back to the roadmap', kind: 'ghost', go: () => { on(); App.home(); } }, { label: 'Resume', go: () => { on(); Clock.resume(); if (mid) a.play().catch(() => {}); } }] });
};
$('#pauseBtn').onclick = () => (Replay.mode === 'replay' ? Replay.run() : pauseStage());
document.addEventListener('keydown', e => { if ((e.key === 'p' || e.key === 'P') && !e.target.closest('input, textarea') && Replay.mode === 'pause') pauseStage(); });
document.addEventListener('click', e => {
  const go = e.target.closest('[data-open]'); if (go && !App.unlocked(+go.dataset.open)) return; if (go) { e.stopPropagation(); Sfx.play('tap'); App.open(+go.dataset.open); return; }
  const b = e.target.closest('[data-pick]'); if (!b) return;
  const i = +b.dataset.pick;
  if (!App.unlocked(i)) { const li = b.closest('.rm-step'); if (li) wobble(li); return; }   // locked: play the stages one by one
  if (i === App.sel && e.detail > 1 && App.canOpen(i)) { App.open(i); return; }
  if (i !== App.sel) { Sfx.play('tap'); App.pick(i); if (innerWidth < 900) $('#overview').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});
document.addEventListener('keydown', e => {
  if ($('#pathView').hidden || !$('#modal').hidden || e.target.closest('input, textarea')) return;
  const i = App.sel;
  if (['ArrowDown', 'ArrowRight'].includes(e.key) && i < STAGES.length - 1 && App.unlocked(i + 1)) { e.preventDefault(); App.pick(i + 1); }
  if (['ArrowUp', 'ArrowLeft'].includes(e.key) && i > 0) { e.preventDefault(); App.pick(i - 1); }
  if (e.key === 'Enter' && !e.target.closest('button') && App.canOpen(i)) { e.preventDefault(); App.open(i); }
});
addEventListener('resize', () => requestAnimationFrame(() => Roadmap.draw(true)));
document.addEventListener('keydown', e => { if (false && App.cur === 4 && App.S && App.S.keys && $('#modal').hidden && !$('.break') && !e.target.closest('input, textarea')) App.S.keys(e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden && $('#modalTitle').textContent === 'Start over?') Modal.close(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) Clock.pause(); else if ($('#modal').hidden) Clock.resume(); });
App.renderPath();
if (window.SAA) SAA.onContext(ctx => { if (ctx && ctx.state && (ctx.state.done || ctx.state.ans)) { Store.data = { done: (ctx.state.done || []).slice(), ans: { ...(ctx.state.ans || {}) } }; App.completed = Store.isDone(STAGES.length - 1); App.sel = null; if (App.cur < 0) App.renderPath(); } });

/* ---------------- full screen ---------------- */
{
  const root = document.documentElement;
  const on = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const can = !!(root.requestFullscreen || root.webkitRequestFullscreen) && (document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const sync = () => {
    document.body.classList.toggle('is-fs', on());
    $$('.fs-btn').forEach(b => { b.title = b.ariaLabel = on() ? 'Exit full screen' : 'Full screen'; });
  };
  $$('.fs-btn').forEach(b => {
    if (!can) { b.hidden = true; return; }   // e.g. inside a frame that does not allow it
    b.onclick = () => {
      Sfx.play('tap');
      if (on()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    };
  });
  document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync); sync();
}

/* ---------------- sound on / off (bottom left, above the jump menu) ----------------
   Mutes the voice and the sound effects; everything still runs at the same pace (the words still light up in time).
   With the loudness meter on (the narrator's lip-sync), the voice is silenced after the meter, so her mouth still moves. */
const Sound = {
  muted: (() => { try { return localStorage.getItem('s10.muted') === '1'; } catch (e) { return false; } })(),
  apply() {
    const lv = window.NarrLevel, a = Voice.audio;
    if (lv && lv.ok && lv.gain) { lv.gain.gain.value = this.muted ? 0 : 1; a.muted = false; } else a.muted = this.muted;
    const b = $('#muteBtn');
    if (b) { b.classList.toggle('off', this.muted); b.setAttribute('aria-pressed', String(this.muted)); b.title = b.ariaLabel = this.muted ? 'Sound off · tap to turn it on' : 'Sound on · tap to turn it off'; }
  },
  toggle() {
    this.muted = !this.muted;
    try { localStorage.setItem('s10.muted', this.muted ? '1' : '0'); } catch (e) { /* private window */ }
    try { if (this.muted && window.speechSynthesis && speechSynthesis.speaking) speechSynthesis.cancel(); } catch (e) { /* none */ }
    this.apply(); Sfx.play('tap');
  }
};
window.S5Sound = Sound;
{ const b = $('#muteBtn'); if (b) b.onclick = () => Sound.toggle(); Sound.apply(); }

/* ---------------- previous / next part (bottom right, inside a stage) ----------------
   Steps through the parts of the stage (the same parts as the jump menu); past the last part it opens the next stage,
   before the first part the last part of the stage before. */
const SceneNav = {
  pos(d) {
    let i = App.cur, k = (App.part || 0) + d;
    if (i < 0) return null;
    if (k < 0) { i--; if (i < 0) return null; k = JUMP_PARTS[i].length - 1; }
    else if (k >= JUMP_PARTS[i].length) { i++; k = 0; if (i >= STAGES.length) return null; }
    return App.unlocked(i) ? [i, k] : null;
  },
  go(d) { const t = this.pos(d); if (!t) return; Sfx.play('tap'); GlossPop.close(); App.open(t[0], t[1]); },
  sync() {
    const pv = $('#prevPart'), nx = $('#nextPart'); if (!pv || !nx || typeof App === 'undefined') return;
    const a = this.pos(-1), b = this.pos(1), name = t => t ? `${STAGES[t[0]].name} · ${JUMP_PARTS[t[0]][t[1]]}` : '';
    pv.disabled = !a; nx.disabled = !b;
    pv.title = pv.ariaLabel = a ? `Back: ${name(a)}` : 'This is the first part';
    nx.title = nx.ariaLabel = b ? `Next: ${name(b)}` : 'This is the last part';
  }
};
window.S5Nav = SceneNav;
{ const pv = $('#prevPart'), nx = $('#nextPart'); if (pv) pv.onclick = () => SceneNav.go(-1); if (nx) nx.onclick = () => SceneNav.go(1); SceneNav.sync(); }
