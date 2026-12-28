/* Segment 10 · Module 3 Assessment · the content and the eight steps of the test (sheet "Seg 10", stages 10.1-10.8).
   Part A (20 marks) is marked here, one mark an item. Part B (30 marks) is marked by a person.
   One try an item, no hints, no right or wrong feedback during the test, no marks taken away. */
'use strict';

/* ---------------- pictures ----------------
   Save each ChatGPT picture in assets/img/ with its name (png, jpg or webp). Until it is there, a plain card shows its name. */
const pic = (name, alt, cls = '') => `<img class="${cls}" data-pic="${name}" data-ext="0" src="${IMG}${name}.png" alt="${esc(alt)}" draggable="false">`;
const PIC_EXT = ['png', 'jpg', 'webp', 'jpeg'];
document.addEventListener('error', e => {
  const im = e.target; if (!im.dataset || !im.dataset.pic) return;
  const k = +im.dataset.ext + 1;
  if (k < PIC_EXT.length) { im.dataset.ext = k; im.src = `${IMG}${im.dataset.pic}.${PIC_EXT[k]}`; return; }
  const name = im.dataset.pic; delete im.dataset.pic; im.classList.add('pic-todo');
  im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540"><rect width="960" height="540" fill="#DDE5F6"/><path d="M0 430 260 250l170 120 190-170 340 250v90H0z" fill="#C3D0EC"/><circle cx="720" cy="130" r="46" fill="#F7D79A"/><text x="480" y="500" text-anchor="middle" font-family="Arial" font-size="24" fill="#3A4A78">Picture to add: ${name}.png</text></svg>`);
}, true);

/* ---------------- reading material ---------------- */
const notice = (html, head = 'Notice') => `<article class="n10"><b class="n10-h">${head}</b><p>${html}</p></article>`;
const M = 'M', A = 'A', OFF = 'OFF';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DUTY = [   // each box: [shift, place]; the learner's row is "You"
  ['You',   [M, 'Hall'],   [M, 'Kitchen'], [A, 'Kitchen'], [A, 'Kitchen'], OFF,          [M, 'Hall']],
  ['Ravi',  [M, 'Store'],  [A, 'Store'],   [M, 'Store'],   [M, 'Chairs'],  [M, 'Store'], OFF],
  ['Salma', [A, 'Hall'],   [M, 'Hall'],    OFF,            [M, 'Hall'],    [A, 'Hall'],  OFF],
  ['Divya', OFF,           [M, 'Desk'],    [M, 'Desk'],    [A, 'Desk'],    [M, 'Desk'],  [M, 'Desk']]
];
const dutyList = () => `<article class="duty"><b class="n10-h">Duty list</b><table><thead><tr><th scope="col">Name</th>${DAYS.map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead>
  <tbody>${DUTY.map(([n, ...c]) => `<tr class="${n === 'You' ? 'me' : ''}"><th scope="row">${n}</th>${c.map(x => x === OFF ? '<td class="off">OFF</td>' : `<td><b>${x[0]}</b><span>${x[1]}</span></td>`).join('')}</tr>`).join('')}</tbody></table>
  <p class="duty-key"><b>M</b> morning shift, 8 A.M. to 4 P.M. <b>A</b> afternoon shift, 12 noon to 8 P.M.</p></article>`;

/* ---------------- Part A: the items ----------------
   type: one (tap one of three) · drag (cards into slots) · tone (Impolite / Blunt / Polite) · mark (tap the blunt words) */
const o = (t, ok) => ({ t, ok: !!ok });
const PART_A = {
  listen: [
    { id: 'L1', type: 'drag', audio: ['L1'], img: 'L1-hall-jobs', alt: 'A hall with chairs and tables, before an event.', q: 'Listen. Put the two jobs in order.', slots: [['1', 'First'], ['2', 'Second']],
      tiles: [['2', 'Place a bottle of water on each table.'], ['1', 'Put the chairs in rows.']], ans: 'First: Put the chairs in rows. Second: Place a bottle of water on each table.', why: 'She said “First … Then …”: the chairs come first.' },
    { id: 'L2', type: 'one', audio: ['L2'], img: 'L2-hall-fans', alt: 'The hall, with fans and a closed main door.', q: 'Listen. What do you do first?', opts: [o('Switch on all the fans in the hall', 1), o('Open the main door of the hall'), o('Do both jobs at the same time')],
      why: '“Before you open the main door” means the fans come first, even though you hear “door” first.' },
    { id: 'L3', type: 'one', audio: ['L3a', 'L3b'], img: 'L3-salma-store', alt: 'Salma talks to a helper at the store room.', q: 'Listen. Which say-back is right?', opts: [o('“So you need the small fan and two mats?”'), o('“So you need two big fans and one mat?”'), o('“So you need the big fan and two mats?”', 1)],
      why: 'Salma said: “No, I need the big one. I also need two mats, please.”' },
    { id: 'L4', type: 'drag', audio: ['L4'], img: 'L4-meeting-change', alt: 'The person in charge speaks to the staff.', q: 'Listen. Drag the time and the place into your note.', note: true, slots: [['11 A.M.', 'Time', 'time'], ['Room 3', 'Place', 'place']],
      tiles: [['10 A.M.', '10 A.M.', 'time'], ['11 A.M.', '11 A.M.', 'time'], ['12 noon', '12 noon', 'time'], ['Hall', 'Hall', 'place'], ['Room 3', 'Room 3', 'place'], ['Room 5', 'Room 5', 'place']],
      ans: '11 A.M., Room 3', why: 'The meeting is not at 10 A.M. in the hall. It is now at 11 A.M., in Room 3.' },
    { id: 'L5', type: 'one', audio: ['L5'], img: 'L5-phone-banner', alt: 'A helper with a banner in the hall gets a phone call.', q: 'The person in charge phones you. Listen. Choose your reply.', opts: [o('“I hang the banner here every day.”'), o('“I am hanging the banner right now.”', 1), o('“I hung the banner here yesterday.”')],
      why: '“Right now” asks about this moment, so the reply uses am + -ing: “I am hanging …”.' },
    { id: 'L6', type: 'one', audio: ['L6'], img: 'L6-sign-board', alt: 'Ravi beside a sign board.', q: 'Listen. Which action was happening for longer?', opts: [o('Painting the sign board', 1), o('The lights going off'), o('Both took the same time')],
      why: 'Painting was the long action (was painting). The lights went off in the middle of it.' },
    { id: 'L7', type: 'one', audio: ['L7'], img: 'L7-boxes', alt: 'Boxes in the corridor, waiting to be moved.', q: 'Listen. Where do the boxes go after lunch?', opts: [o('Room 3'), o('Room 5', 1), o('The hall')],
      why: 'She changed the place at the end: “after lunch, put them in Room 5”.' }
  ],
  speak: [
    { id: 'S1', type: 'one', img: 'S1-heavy-box', alt: 'A large box on the floor. Ravi stands nearby.', q: 'The box is too heavy. What do you say to Ravi?', opts: [o('“Could you help me lift this box, please?”', 1), o('“Help me lift this box now.”'), o('“Lift this box, Ravi.”')],
      why: '“Could you …, please?” is a polite question, so Ravi is happy to help.' },
    { id: 'S2', type: 'one', img: 'S2-reading-names', alt: 'The person in charge reads out names on the microphone.', q: 'The person in charge is reading out names to the staff on the microphone. You need the store key. What do you do?', opts: [o('Say “May I have the store key?” while she is reading out the names'), o('Wait until she finishes, then say “Excuse me, may I have the store key, please?”', 1), o('Go up to her and say “Give me the store key.” at once')],
      why: 'Wait until she is free, then ask with “Excuse me, may I …, please?”.' },
    { id: 'S3', type: 'tone', q: 'How does each line sound? Tap Impolite, Blunt or Polite.', lines: [['Could you pass me the tape, please?', 'Polite'], ['Pass the tape.', 'Blunt'], ['Pass the tape now. Be quick.', 'Impolite'], ['May I put my bag on this shelf, please?', 'Polite']],
      ans: '“Could you pass me the tape, please?” Polite · “Pass the tape.” Blunt · “Pass the tape now. Be quick.” Impolite · “May I put my bag on this shelf, please?” Polite',
      why: '“Could you …, please?” and “May I …, please?” are polite. “Pass the tape.” is blunt: an order with no polite words. “Pass the tape now. Be quick.” is impolite, because it pushes the person.' },
    { id: 'S4', type: 'one', img: 'S4-stage-mic', alt: 'A microphone on the stage. The person in charge stands beside it.', q: 'You want to use the microphone on the stage. What do you say to the person in charge?', opts: [o('“May you give me the microphone on the stage?”'), o('“May I use the microphone, please?”', 1), o('“I use the microphone on the stage now.”')],
      why: 'Use “May I …?” to ask for permission for yourself. “May you …?” is not correct.' }
  ],
  read: [
    { id: 'R1', type: 'one', left: () => notice('Wednesday only: the staff lunch moves from 1 P.M. to 1:30 P.M. The place is the same: Room 2.'), q: 'What has changed?', opts: [o('The place'), o('The time', 1), o('The day')],
      why: 'Only the time moves, from 1 P.M. to 1:30 P.M. The day and the place stay the same.' },
    { id: 'R2', type: 'one', left: () => `<article class="n10 role"><b class="n10-h">Your role</b><p>Kitchen helper, Wednesday, 12 noon to 3 P.M.</p></article>${notice('Thursday: the gate team starts at 7 A.M., not 8 A.M.')}`, q: 'Does this change affect you?', opts: [o('“Yes. My work starts at 7 A.M. now.”'), o('“Yes. The kitchen opens at 7 A.M. now.”'), o('“No. It is for the gate team on Thursday.”', 1)],
      why: 'The change is for the gate team on Thursday. You are a kitchen helper on Wednesday.' },
    { id: 'R3', type: 'one', left: dutyList, wide: true, q: 'What is your task and time on Thursday?', opts: [o('Chairs, 8 A.M. to 4 P.M.'), o('Kitchen, 8 A.M. to 4 P.M.'), o('Kitchen, 12 noon to 8 P.M.', 1)],
      why: 'Your Thursday says A, Kitchen. A means 12 noon to 8 P.M.' },
    { id: 'R4', type: 'one', left: () => notice('The garden is closed on Wednesday. Please use the front gate.', 'Notice 1') + notice('All staff: your pay day has changed. Read the new date below.', 'Notice 2'), q: 'Which notice must you read closely?', opts: [o('Notice 2: Your pay day has changed.', 1), o('Notice 1: The garden is closed.'), o('Neither of them.')],
      why: 'The first line of Notice 2 says that your pay day has changed, so you read it closely.' },
    { id: 'R5', type: 'one', left: dutyList, wide: true, q: 'Look at the duty list again. Which days are Salma’s days off?', opts: [o('Wednesday and Saturday', 1), o('Monday and Friday'), o('Tuesday only')],
      why: 'Salma’s row says OFF on Wednesday and on Saturday.' },
    { id: 'R6', type: 'drag', q: 'Drag the right words into the notice.', gaps: 'Right now, the helpers {0} the stage. The event {1} at 10 A.M. every Saturday and {2} at 1 P.M.', slots: [['are setting up'], ['starts'], ['ends']],
      tiles: [['set up', 'set up'], ['starts', 'starts'], ['is starting', 'is starting'], ['are setting up', 'are setting up'], ['ends', 'ends']],
      ans: 'Right now, the helpers are setting up the stage. The event starts at 10 A.M. every Saturday and ends at 1 P.M.', why: '“Right now” takes “are setting up”. “Every Saturday” takes “starts” and “ends”.' }
  ],
  write: [
    { id: 'W1', type: 'one', full: 'diary', q: 'Which diary entry is complete?', opts: [o('Fri 11 Oct, staff meeting, Room 5'), o('Fri 11 Oct, 9 A.M., staff meeting, Room 5', 1), o('9 A.M., staff meeting, Room 5')],
      why: 'Entry B has the date, the time and the place. One missing fact can send you to the wrong place or time.' },
    { id: 'W2', type: 'mark', q: 'Highlight the words that make this message blunt.', words: ['Bring', 'me', 'the', 'tape', 'now.'], need: [0, 4], no: [2, 3], ans: 'Bring me · now', why: '“Bring me” is an order, and “now” adds pressure. “Could you …, please?” is polite.' },
    { id: 'W3', type: 'one', full: 'chat', q: 'Which chat message needs no follow-up question?', opts: [o('Could you help me with something on the stage at 2 P.M.? It is too much for one person. Thank you.'), o('Could you help me put up the banner on the stage at 2 P.M.? It is too long for one person. Thank you.', 1), o('Could you help me put up the banner on the stage this week? It is too long for one person. Thank you.')],
      why: 'It says what, where, when and why, so no one needs to ask a question.' }
  ]
};
const ALL_A = Object.values(PART_A).flat();
const isRight = id => { const a = Store.ans(id); return !!(a && a.ok); };
const scoreA = () => ALL_A.filter(x => isRight(x.id)).length;
/* an answer: kept with the progress and sent to the platform (keys: m3_test_l1, m3_test_b1_listen …) */
const respond = r => { try { window.SAA && SAA.respond(r); } catch (e) { /* not in the player */ } };
const keep = (id, text, ok) => { Store.save(id, ok === undefined ? { text } : { text, ok }); respond({ ['m3_test_' + id.toLowerCase()]: text }); };

/* ---------------- audio: each clip plays two times by itself, two seconds apart ----------------
   Plays are counted, so leaving the step and coming back (or a reload) never gives extra plays. */
const running = async (ms, live) => { for (let t = 0; t < ms;) { await sleep(100); if (!live()) return false; if (!App.paused) t += 100; } return true; };
async function playTwice(id, clips, live, show) {
  while (Motion.busy) await sleep(100);
  if (!live()) return false;
  if (Sound.muted) Sound.toggle();   // the learner must be able to hear the test
  const key = id + '_plays';
  for (let n = (REVIEW ? 0 : Store.ans(key) || 0) + 1; n <= 2; n++) {
    Store.save(key, n); show(n);
    Voice.play(clips, false);
    let quiet = 0; await running(300, live);
    while (quiet < 6) { await sleep(100); if (!live()) return false; if (!App.paused) quiet = voiceBusy() ? 0 : quiet + 1; }
    if (n < 2) { show(0); if (!await running(2000, live)) return false; }
  }
  show(3); return true;
}
const audioCard = (img, alt) => `<figure class="pic-card a10">${pic(img, alt)}<figcaption class="play-state" id="playState" aria-live="polite"></figcaption></figure>`;
const showPlay = n => { const e = $('#playState'); if (e) { e.className = 'play-state' + (n === 1 || n === 2 ? ' on' : ''); e.innerHTML = `${ICON_SPEAKER}<span>${n === 0 ? 'The audio plays once more…' : n === 3 ? 'Now choose your answer.' : n === 1 ? 'Playing: first time' : 'Playing: second time'}</span>`; } };

/* ---------------- a run of Part A items: one try each, the next one opens by itself ---------------- */
function runItems(S, items, me) {
  const next = () => {
    const i = S.part ? S.part - 1 : items.findIndex(x => !Store.ans(x.id));
    if (i < 0) return S.done();
    ask(i);
  };
  const ask = i => {
    at(i + 1);
    const x = items[i], root = {}; S.item = root;
    const live = () => App.cur === me && App.S === S && S.item === root;
    dots(items.length, i); Hint.off(); FB.hide();
    Instr.set(qn(i + 1, items.length, esc(x.q)));
    const finish = (text, ok) => {
      if (S.item !== root || root.over) return; root.over = true;
      if (x.audio) Voice.stop();
      keep(x.id, text, ok); Sfx.play('pop');
      setTimeout(() => { if (!live()) return; if (i + 1 < items.length) { S.part = REVIEW ? i + 2 : 0; if (REVIEW) ask(i + 1); else next(); } else S.done(); }, 700);
    };
    ({ one: askOne, drag: askDrag, tone: askTone, mark: askMark })[x.type](S, x, finish, live);
    if (x.audio) {
      const r = $('#layR'); r.inert = true; r.classList.add('waiting');
      playTwice(x.id, x.audio, live, showPlay).then(ok => { if (ok && live()) { r.inert = false; r.classList.remove('waiting'); sweep(r); } });
    }
  };
  next();
}
const leftOf = x => x.left ? `<div class="paper">${x.left()}</div>` : x.audio ? audioCard(x.img, x.alt) : `<figure class="pic-card">${pic(x.img, x.alt)}</figure>`;

function askOne(S, x, finish) {
  const opts = `${actHint(x.audio ? 'Listen first. Then tap one answer. You have one try.' : 'Tap one answer. You have one try.')}<div class="choice"><div class="opts">${x.opts.map((v, k) => `<button type="button" class="opt" data-k="${k}">${esc(v.t)}</button>`).join('')}</div></div>`;
  S.body.innerHTML = x.full ? `<div class="lay one full10 ${x.full}"><section class="box" id="layR">${opts}</section></div>` : lay(leftOf(x), opts, x.wide ? 'w60' : 'w55');
  $$('.opt', S.body).forEach(b => b.onclick = () => {
    const v = x.opts[b.dataset.k];
    b.classList.add('picked'); $$('.opt', S.body).forEach(y => { y.disabled = true; });
    finish(v.t, v.ok);
  });
}

/* cards into slots: drag a card, or tap a card and then a slot. The answer is final when every slot is filled. */
function askDrag(S, x, finish) {
  const slot = k => `<span class="sg-target slot10${x.gaps ? ' gap' : ''}" data-k="${k}" tabindex="0" role="button" aria-label="${esc(x.gaps ? `Gap ${k + 1}` : x.slots[k][1])}: empty"></span>`;
  const bank = `<div class="bank"><span class="bank-tab">Answer Bank</span><div class="tiles">${x.tiles.map(([v, t, g], k) => `<button type="button" class="tile" data-i="${k}" data-v="${esc(v)}" data-g="${g || ''}">${esc(t)}</button>`).join('')}</div></div>`;
  const help = actHint(`${x.audio ? 'Listen first. ' : ''}Drag a card, or tap a card and then a box. When every box is full, that is your answer.`);
  if (x.gaps) S.body.innerHTML = `<div class="lay one full10"><section class="box" id="layR">${help}<article class="n10 gaps"><b class="n10-h">Notice</b><p>${x.gaps.replace(/\{(\d)\}/g, (_, k) => slot(+k))}</p></article>${bank}</section></div>`;
  else S.body.innerHTML = lay(leftOf(x), `${help}<div class="slots10${x.note ? ' note' : ''}">${x.note ? '<b class="n10-h">My note: meeting</b>' : ''}${x.slots.map((s, k) => `<div class="row10"><b>${s[1]}</b>${slot(k)}</div>`).join('')}</div>${bank}`, 'w45');
  const slots = $$('.slot10', S.body), bankEl = $('.tiles', S.body);
  let held = null, over = false;
  const label = s => { const t = $('.tile', s); s.classList.toggle('full', !!t); s.setAttribute('aria-label', `${s.getAttribute('aria-label').split(':')[0]}: ${t ? t.textContent : 'empty'}`); };
  const hold = t => { $$('.tile.sel', S.body).forEach(y => y.classList.remove('sel')); held = t; if (t) t.classList.add('sel'); };
  const put = (t, s) => {
    if (over) return;
    const want = x.slots[s.dataset.k][2];
    if (want && t.dataset.g !== want) { wobble(s); hold(null); return; }   // a time cannot go in the place box
    const old = $('.tile', s), from = t.closest('.slot10');
    if (old && old !== t) (from || bankEl).appendChild(old);
    s.appendChild(t); hold(null); Sfx.play('drop'); slots.forEach(label);
    if (slots.every(y => $('.tile', y))) {
      over = true; $$('.tile', S.body).forEach(y => { y.disabled = true; });
      const got = slots.map(y => $('.tile', y).dataset.v);
      finish(slots.map((y, k) => x.gaps ? $('.tile', y).textContent : `${x.slots[k][1]}: ${$('.tile', y).textContent}`).join(' · '), got.every((v, k) => v === x.slots[k][0]));
    }
  };
  $$('.tile', S.body).forEach(t => {
    const tap = () => { if (over) return; Sfx.play('tap'); const s = t.closest('.slot10'); if (held && held !== t && s) return put(held, s); hold(held === t ? null : t); };
    dragify(t, { tap, drop: (px, py) => { if (over) return; const el = document.elementFromPoint(px, py), s = el && el.closest('.slot10'); if (s) put(t, s); else if (t.closest('.slot10')) { bankEl.appendChild(t); slots.forEach(label); Sfx.play('drop'); } } });
    t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
  });
  slots.forEach(s => { s.onclick = e => { if (held && !e.target.closest('.tile')) put(held, s); }; s.onkeydown = e => { if (e.target === s && (e.key === 'Enter' || e.key === ' ') && held) { e.preventDefault(); put(held, s); } }; });
}

function askTone(S, x, finish) {
  const got = {};
  S.body.innerHTML = `<div class="lay one full10"><section class="box" id="layR">${actHint('Tap one button for each line. You have one try for each line.')}<div class="tones">${x.lines.map(([t], k) => `<div class="tone" data-k="${k}"><p>“${esc(t)}”</p><div role="group" aria-label="${esc(t)}">${['Impolite', 'Blunt', 'Polite'].map(v => `<button type="button" class="tone-b">${v}</button>`).join('')}</div></div>`).join('')}</div></section></div>`;
  $$('.tone', S.body).forEach(r => $$('.tone-b', r).forEach(b => b.onclick = () => {
    got[r.dataset.k] = b.textContent; b.classList.add('picked'); $$('.tone-b', r).forEach(y => { y.disabled = true; }); Sfx.play('tap');
    if (Object.keys(got).length === x.lines.length) finish(x.lines.map((_, k) => got[k]).join(' · '), x.lines.every((l, k) => got[k] === l[1]));
  }));
}

function askMark(S, x, finish) {
  const on = new Set();
  S.body.innerHTML = `<div class="lay one full10"><section class="box" id="layR">${actHint('Tap the words to highlight them. Tap a word again to clear it. Then tap Done.')}<div class="marks">${x.words.map((w, k) => `<button type="button" class="mk" data-k="${k}" aria-pressed="false">${esc(w)}</button>`).join('')}</div>
    <div class="row-btns"><button type="button" class="btn primary" id="markDone" disabled>Done</button></div></section></div>`;
  $$('.mk', S.body).forEach(b => b.onclick = () => { const k = +b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); b.classList.toggle('on', on.has(k)); b.setAttribute('aria-pressed', String(on.has(k))); $('#markDone').disabled = !on.size; Sfx.play('tap'); });
  $('#markDone').onclick = () => { $$('.mk, #markDone', S.body).forEach(b => { b.disabled = true; }); finish(x.words.filter((_, k) => on.has(k)).join(' ').replace('.', ''), x.need.every(k => on.has(k)) && !x.no.some(k => on.has(k))); };
}

/* ---------------- Part B: recording ----------------
   Recordings stay in this page until the learner saves the marking file at the end (the platform cannot take files yet). */
const Recs = {};   // id -> { blob, sec }
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function recorder(host, { id, max, again = true, listenBack = true, live, changed }) {
  let mr = null, stream = null, chunks = [], t0 = 0, timer = 0, takes = 0, busy = false;
  const draw = () => {
    const r = Recs[id], more = !r || (again && takes < 2);
    host.innerHTML = `<div class="rec10 ${r ? 'has' : ''}"><button type="button" class="ans-mic rec-b" aria-label="${r ? 'Record again' : 'Record your answer'}"${more ? '' : ' hidden'}><span class="mic-ico">${ICON_MIC}</span><span class="mic-wave" aria-hidden="true">${'<i></i>'.repeat(9)}</span></button>
      <div class="rec-t"><b>${r ? `Recorded · ${mmss(r.sec)}` : 'Tap the mic to record'}</b><small>${r ? (more ? 'You can record again one time.' : 'This is the recording you will submit.') : `Up to ${max} seconds. Tap again to stop.`}</small></div></div>
      ${r && listenBack ? `<audio controls src="${r.url}"></audio>` : ''}`;
    $('.rec-b', host).onclick = toggle;
  };
  const stop = () => { if (mr && mr.state === 'recording') mr.stop(); };
  async function toggle() {
    if (mr && mr.state === 'recording') return stop();
    if (busy) return; busy = true; Voice.stop();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { busy = false; host.dispatchEvent(new CustomEvent('nomic')); return; }
    busy = false;
    if (!live()) { stream.getTracks().forEach(t => t.stop()); return; }
    chunks = []; mr = new MediaRecorder(stream); takes++;
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    mr.onstop = () => {
      clearInterval(timer); document.body.classList.remove('recording'); stream.getTracks().forEach(t => t.stop());
      if (!live()) return;
      const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }), sec = Math.max(1, Math.round((Date.now() - t0) / 1000));
      if (Recs[id]) URL.revokeObjectURL(Recs[id].url);
      Recs[id] = { blob, sec, url: URL.createObjectURL(blob) }; Sfx.play('drop'); draw(); changed && changed();
    };
    mr.start(); t0 = Date.now(); document.body.classList.add('recording');
    const box = $('.rec10', host), b = $('.rec-t b', host), sm = $('.rec-t small', host), old = $('audio', host); if (old) old.remove();
    box.classList.add('on'); $('.rec-b', host).setAttribute('aria-label', 'Stop recording'); sm.textContent = 'Tap again to stop.'; changed && changed();
    const tick = () => { const s = Math.floor((Date.now() - t0) / 1000); b.textContent = `Recording · ${mmss(s)} of ${mmss(max)}`; if (!live() || s >= max) stop(); };
    tick(); timer = setInterval(tick, 200);
  }
  draw();
}
const RECORDED = id => Recs[id] ? `[Voice recording, ${Recs[id].sec} seconds]` : '';
/* Submit with nothing in it: ask once, so a slip does not lose the marks */
const sure = (empty, go) => empty ? Modal.open({ title: 'No answer yet', text: 'You have not answered. Do you want to submit anyway?', buttons: [{ label: 'Go back', kind: 'ghost', go: () => {} }, { label: 'Submit', go }] }) : go();
const factCard = html => `<article class="n10 fact"><b class="n10-h">Fact card</b><p>${html}</p></article>`;
const submitRow = (left = '') => `<div class="row-btns">${left}<button type="button" class="btn primary" id="subBtn">Submit</button></div>`;

/* one screen that is answered by speaking; if the microphone does not work, a text box opens instead */
function speakTask(S, { id, left, hint, max = 40, again = true, listenBack = true, live, then, cls = 'w55' }) {
  S.body.innerHTML = lay(left, `${actHint(hint)}<div id="recHost" class="rec-host big"></div>${submitRow()}`, cls);
  const h = $('#recHost'), sub = $('#subBtn');
  recorder(h, { id, max, again, listenBack, live, changed: () => { sub.disabled = document.body.classList.contains('recording'); } });
  h.addEventListener('nomic', () => { h.innerHTML = `<p class="nomic">The microphone is not available here. Type what you want to say.</p><textarea class="ta10" id="ta" maxlength="600" aria-label="Your answer"></textarea>`; $('#ta').focus(); });
  sub.onclick = () => { const ta = $('#ta'), text = RECORDED(id) || (ta && ta.value.trim() ? `[Typed, no microphone] ${ta.value.trim()}` : ''); sure(!text, () => { if (!live()) return; keep(id, text); Sfx.play('tap'); then(); }); };
}
/* the listening part of tasks 1 and 2: audio two times, then say it or type it */
function sayOrType(S, { id, clip, img, alt, q, live, then }) {
  S.body.innerHTML = lay(audioCard(img, alt), `${actHint('Listen first. Then say it (up to 20 seconds) or type it.')}<textarea class="ta10" id="ta" maxlength="400" placeholder="Type your answer here…" aria-label="${esc(q)}"></textarea><p class="or10">or</p><div id="recHost" class="rec-host"></div>${submitRow()}`, 'w55');
  const h = $('#recHost'), sub = $('#subBtn'), r = $('#layR');
  recorder(h, { id, max: 20, live, changed: () => { sub.disabled = document.body.classList.contains('recording'); } });
  h.addEventListener('nomic', () => { h.innerHTML = '<p class="nomic">The microphone is not available here. Please type your answer.</p>'; $('#ta').focus(); });
  sub.onclick = () => { keep(id, [$('#ta').value.trim(), RECORDED(id)].filter(Boolean).join(' ')); Sfx.play('tap'); then(); };   // no answer: the task still moves on
  r.inert = true; r.classList.add('waiting');
  playTwice(id, [clip], live, showPlay).then(ok => { if (ok && live()) { r.inert = false; r.classList.remove('waiting'); $('#playState span').textContent = 'Now say it or type it.'; } });
}
/* one screen that is answered by typing (fields: [id, label]) */
function typeTask(S, { left, hint, fields, rows = 5, words = 0, live, then, cls = 'w55' }) {
  S.body.innerHTML = lay(left, `${actHint(hint)}<div class="fields">${fields.map(([id, label]) => `<label class="fld">${label ? `<span>${label}</span>` : ''}<textarea class="ta10" data-id="${id}" rows="${rows}" maxlength="600"${label ? '' : ' aria-label="Your answer"'}></textarea></label>`).join('')}</div>${submitRow(words ? `<small class="wc" id="wc">0 of ${words} words</small>` : '')}`, cls);
  const tas = $$('.ta10', S.body), sub = $('#subBtn');
  if (words) tas[0].oninput = () => { const n = tas[0].value.trim().split(/\s+/).filter(Boolean).length; $('#wc').textContent = `${n} of ${words} words`; $('#wc').classList.toggle('over', n > words); sub.disabled = n > words; };
  sub.onclick = () => sure(tas.some(t => !t.value.trim()), () => { if (!live()) return; tas.forEach(t => keep(t.dataset.id, t.value.trim())); Sfx.play('tap'); then(); });
}
/* the screens of a Part B step, in order; a finished screen is not opened again */
function runTasks(S, tasks, me) {
  const go = i => {
    if (i >= tasks.length) return S.done();
    at(i + 1); S.item = i; dots(tasks.length, i); Hint.off(); FB.hide(); Voice.stop();
    const x = tasks[i]; Instr.set(qn(i + 1, tasks.length, x.q));
    const live = () => App.cur === me && App.S === S && S.item === i;
    x.show({ live, then: () => go(i + 1) });
  };
  const first = tasks.findIndex(x => !Store.ans(x.id));
  go(S.part ? S.part - 1 : first < 0 ? tasks.length : first);
}
const begun = ids => () => ids.some(id => Store.ans(id) || Store.ans(id + '_plays'));

const PASSAGE = 'By the autumn of 1903, Wilbur and Orville had designed and built an airplane powered by a gasoline engine. On December 17th, 1903, they made the world\'s first flight in a machine that was heavier than air and powered by an engine. Orville flew the plane 36 meters. He was in the air for 12 seconds. The two brothers made three more flights that day.';
const MEETING = 'Staff meeting: not on Thursday, 10 October, at 3 P.M. now. It is on Friday, 11 October, at 9 A.M., in Room 5.';

/* ---------------- the eight steps ---------------- */
const partA = (me, key, extra) => ({ time: extra.time, started: begun(PART_A[key].map(x => x.id)), run(S) { Clock.start(extra.sec, timeUp); runItems(S, PART_A[key], me); }, ...extra });
const STAGES = [
  partA(0, 'listen', { name: 'Listening', kind: 'Part A', color: '#7FA9E8', chips: ['Listening'], stats: [['7', 'questions'], ['7', 'marks']], time: '4 min', sec: 240, icon: 'ico-listen.svg', blurb: 'Listen to seven short audios. Each one plays two times by itself.' }),
  partA(1, 'speak', { name: 'Choose What to Say', kind: 'Part A', color: '#F4A483', chips: ['Speaking'], stats: [['4', 'questions'], ['4', 'marks']], time: '2.5 min', sec: 150, icon: 'ico-speak.svg', blurb: 'Read each situation and choose the best thing to say.' }),
  partA(2, 'read', { name: 'Reading', kind: 'Part A', color: '#6FC3A0', chips: ['Reading'], stats: [['6', 'questions'], ['6', 'marks']], time: '3 min', sec: 180, icon: 'st6-scan.webp', blurb: 'Read notices and a duty list, then answer six questions.' }),
  partA(3, 'write', { name: 'Choose and Fix', kind: 'Part A', color: '#E8B37F', chips: ['Writing'], stats: [['3', 'questions'], ['3', 'marks']], time: '1.5 min', sec: 90, icon: 'st6-memo.webp', blurb: 'Choose a diary entry and a message, and find the blunt words.' }),
  { name: 'Your Part A Score', kind: 'Results', color: '#B79AE8', chips: ['Score'], stats: [['20', 'marks']], time: '1 min', icon: 'ico-score.svg', again: true, blurb: 'See your score, and the reason for each question you got wrong.', run: results },
  { name: 'Listen and Speak', kind: 'Part B', color: '#7FA9E8', chips: ['Listening', 'Speaking'], stats: [['3', 'tasks'], ['14', 'marks']], time: '5.5 min', icon: 'ico-mic.svg', blurb: 'Listen, say what you heard, then record three spoken tasks.', started: begun(['B1_listen', 'B1_speak', 'B2_listen', 'B2_speak', 'B3_speak']),
    run(S) {
      Clock.start(330, timeUp);
      const say = (id, fact, img, alt) => ({ live, then }) => speakTask(S, { id, left: `<div class="paper">${fact ? factCard(fact) : ''}${pic(img, alt, 'under')}</div>`, hint: 'Record up to 40 seconds. You can listen, and record again one time.', live, then });
      const T1 = ['T1-room-chairs', 'A room with many chairs.'], T2 = ['T2-front-desk', 'The front desk with a guest list. Salma stands nearby.'];
      const hear = (id, clip, [img, alt], q) => ({ id, q, show: ({ live, then }) => sayOrType(S, { id, clip, img, alt, q, live, then }) });
      runTasks(S, [
        hear('B1_listen', 'T1', T1, 'What is the new plan? Say it or type it.'),
        { id: 'B1_speak', q: 'There are sixty chairs, and you need help. Ask Ravi. Say what you need and when.', show: say('B1_speak', 'The plan: Room 4, 2 P.M. First count the chairs, then cover them.', ...T1) },
        hear('B2_listen', 'T2', T2, 'What does Salma need? Say it or type it.'),
        { id: 'B2_speak', q: 'You are writing the guests’ names at the front desk, and you must finish first. Put Salma off politely, and say when you can help.', show: say('B2_speak', 'Salma needs two big jugs of water from the kitchen.', ...T2) },
        { id: 'B3_speak', q: 'Look at the picture. Ask the person in charge for permission to leave for forty minutes. Say why, and say what you were doing when your sister called.',
          show: ({ live, then }) => speakTask(S, { id: 'B3_speak', left: `<div class="paper">${pic('T3-sister-calls', 'A helper sweeps the stage and answers a phone call. In a bubble, a schoolgirl stands beside a school bus that is not working.', 'under')}<p class="story10">You were sweeping the stage when your sister called. Her school bus is not working, so you must bring her home.</p></div>`, hint: 'Record up to 40 seconds. You can listen, and record again one time.', live, then }) }
      ], 5);
    } },
  { name: 'Read and Write', kind: 'Part B', color: '#6FC3A0', chips: ['Reading', 'Writing'], stats: [['3', 'tasks'], ['13', 'marks']], time: '5 min', icon: 'st6-plan.webp', blurb: 'Read a notice and the duty list. Then write a diary entry and two messages.', started: begun(['B4_when_where', 'B4_diary', 'B5_message', 'B6_rewrite']),
    run(S) {
      Clock.start(300, timeUp);
      runTasks(S, [
        { id: 'B4_when_where', q: 'Read the notice and the duty list. Answer the three questions.', show: a => typeTask(S, { ...a, cls: 'w55', left: `<div class="paper">${notice(MEETING)}${dutyList()}</div>`, hint: 'Type a short answer for each question.', rows: 1,
          fields: [['B4_when_where', 'When and where is the meeting now?'], ['B4_for_you', 'Is this notice for you? Why?'], ['B4_friday', 'Look at your row on the duty list. What do you have on Friday?']] }) },
        { id: 'B4_diary', q: 'Write your diary entry for the meeting.', show: a => typeTask(S, { ...a, left: `<div class="paper">${factCard('Meeting: Friday, 11&nbsp;October,<br>9&nbsp;A.M., Room&nbsp;5.<br>Your Friday: day off.')}</div>`, hint: 'Type your diary entry.', fields: [['B4_diary', '']] }) },
        { id: 'B5_message', q: 'Write a message to Arjun. Ask him to help you carry twenty chairs to the hall at 3 P.M. Say why.', show: a => typeTask(S, { ...a, left: `<figure class="pic-card">${pic('B5-twenty-chairs', 'Twenty chairs stacked in a corridor outside the hall.')}</figure>`, hint: 'Type your message. Use up to fifty words.', words: 50, fields: [['B5_message', '']] }) },
        { id: 'B6_rewrite', q: 'Rewrite this message politely. Keep the same request. Use the word ‘by’ to give a time.', show: a => typeTask(S, { ...a, left: '<div class="paper"><p class="bubble10">SEND ME THE LIST NOW.</p></div>', hint: 'Type the polite message.', fields: [['B6_rewrite', '']] }) }
      ], 6);
    } },
  { name: 'Read Aloud', kind: 'Part B', color: '#F4A483', chips: ['Reading aloud'], stats: [['1', 'passage'], ['3', 'marks']], time: '1.5 min', icon: 'ico-book.svg', blurb: 'Look over a short passage, record it once, then submit.', again: true, againLabel: 'Save my answers', reopen: () => endOfTest(), started: begun(['B7_read_aloud']),
    run(S) {
      Clock.start(90, timeUp);
      runTasks(S, [{ id: 'B7_read_aloud', q: 'Read the passage aloud.', show: a => speakTask(S, { ...a, id: 'B7_read_aloud', cls: 'w60', max: 60, again: false, listenBack: false, hint: 'Look over the passage first. Then record it once.',
        left: `<div class="paper"><article class="n10 aloud"><p>${PASSAGE}</p></article><small class="credit">VOA Learning English, “Wilbur and Orville Wright: The First Airplane”, 17 March 2025, learningenglish.voanews.com. Public domain. Some sentences were left out.</small></div>` }) }], 7);
    } }
];
const INTROS = [
  { img: 'L1-hall-jobs', alt: 'The hall before an event.', line: 'intro1' }, { img: 'S1-heavy-box', alt: 'A large box on the floor. Ravi stands nearby.', line: 'intro2' },
  { img: 'R0-notice-board', alt: 'A notice board at work.', line: 'intro3' }, { img: 'W0-diary-phone', alt: 'A diary and a phone on a desk.', line: 'intro4' }, null,
  { img: 'T1-room-chairs', alt: 'A room with many chairs.', line: 'intro6' }, { img: 'R0-notice-board', alt: 'A notice board at work.', line: 'intro7' }, { img: 'P8-first-flight', alt: 'An early airplane with two wings flies low over the sand.', line: 'intro8' }
];
const JUMP_PARTS = [
  ['Opening scene', ...PART_A.listen.map(x => x.id)], ['Opening scene', ...PART_A.speak.map(x => x.id)], ['Opening scene', ...PART_A.read.map(x => x.id)], ['Opening scene', ...PART_A.write.map(x => x.id)], ['Results'],
  ['Opening scene', 'Task 1 · listen', 'Task 1 · speak', 'Task 2 · listen', 'Task 2 · speak', 'Task 3 · speak'], ['Opening scene', 'Task a · read', 'Task a · diary', 'Task b · message', 'Task c · rewrite'], ['Opening scene', 'Passage']
];

/* 10.5: the Part A score, with the right answer and the reason for each question that was wrong */
function results(S) {
  const n = scoreA(), bad = ALL_A.filter(x => !isRight(x.id)), title = { L: 'Listening', S: 'Speaking', R: 'Reading', W: 'Writing' };
  respond({ m3_test_part_a_score: String(n) });
  const live = () => App.cur === 4 && App.S === S;
  let left = false; const on = () => { if (left || !live()) return; left = true; S.done(); };
  dots(0); Instr.clear(); FB.hide(); at(0); Clock.start(60, on);
  S.body.innerHTML = `<div class="lay one res"><section class="box"><div class="res-top"><p class="res-n"><b>Part A: ${n}</b> out of twenty</p><button type="button" class="btn primary" id="toB">Go to Part B</button></div>
    ${bad.length ? `<p class="act-hint">Here is the right answer for each question you got wrong. Part B opens by itself after one minute.</p><ol class="res-list" tabindex="0">${bad.map(x => `<li><small>${title[x.id[0]]} · question ${x.id[1]}</small><p class="res-q">${esc(x.q)}</p><p class="res-a">${esc(x.ans || x.opts.find(v => v.ok).t)}</p><p class="res-w">${esc(x.why)}</p></li>`).join('')}</ol>` : '<p class="act-hint">You got every question right. Part B opens by itself after one minute.</p>'}</section></div>`;
  $('#toB').onclick = () => { Sfx.play('tap'); on(); };
}

/* ---------------- the end: one file with every Part B answer, for the person who marks ---------------- */
const B_ITEMS = [
  ['B1_listen', 'Listening · Task 1: What is the new plan?'], ['B1_speak', 'Speaking · Task 1: Ask Ravi for help with sixty chairs. Say what you need and when.'],
  ['B2_listen', 'Listening · Task 2: What does Salma need?'], ['B2_speak', 'Speaking · Task 2: Put Salma off politely, and say when you can help.'],
  ['B3_speak', 'Speaking · Task 3: Ask permission to leave for forty minutes. Say why, and what you were doing when your sister called.'],
  ['B4_when_where', 'Reading · Task a: When and where is the meeting now?'], ['B4_for_you', 'Reading · Task a: Is this notice for you? Why?'], ['B4_friday', 'Reading · Task a: What do you have on Friday?'],
  ['B4_diary', 'Writing · Task a: Diary entry for the meeting'], ['B5_message', 'Writing · Task b: Message to Arjun (twenty chairs, hall, 3 P.M., why)'], ['B6_rewrite', 'Writing · Task c: Rewrite “SEND ME THE LIST NOW.” politely, with “by” and a time'],
  ['B7_read_aloud', 'Read aloud: accuracy, pace and phrasing, one mark each']
];
const B_MARKS = [['Listening', 5], ['Speaking', 9], ['Reading', 3], ['Writing', 10], ['Read aloud', 3]];
async function markingFile() {
  const data = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
  let rows = '';
  for (const [id, label] of B_ITEMS) { const a = Store.ans(id), r = Recs[id]; rows += `<section><h2>${esc(label)}</h2><p>${esc((a && a.text) || 'No answer')}</p>${r ? `<audio controls src="${await data(r.blob)}"></audio>` : ''}</section>`; }
  const html = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Module 3 Assessment · Part B answers</title><style>body{font:16px/1.5 Arial,sans-serif;max-width:760px;margin:32px auto;padding:0 20px;color:#0E1A40}h2{font-size:16px;margin:0 0 6px}section{border-top:1px solid #ccd;padding:14px 0}p{margin:0 0 8px;white-space:pre-wrap}audio{width:100%}td,th{border:1px solid #ccd;padding:8px 12px;text-align:left}table{border-collapse:collapse}</style>
<h1>Module 3 Assessment: Part B answers</h1><p>Name: ______________________    Date: ______________</p><p>Part A (marked by the app): ${scoreA()} out of 20</p>${rows}<section><h2>Part B marks</h2><table><tr><th>Skill</th><th>Mark</th><th>Out of</th></tr>${B_MARKS.map(([k, v]) => `<tr><td>${k}</td><td></td><td>${v}</td></tr>`).join('')}<tr><th>Total</th><td></td><th>30</th></tr></table></section></html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'module-3-assessment-part-b.html'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function endOfTest(saved = false) {
  Modal.open({ title: 'The test is finished', text: saved ? 'Your answers are saved in your downloads. Give the file to your teacher.' : 'Save your Part B answers now, and give the file to your teacher. Your recordings are lost when you close this page.', swiftee: 'celebrating',
    buttons: [{ label: 'Back to the roadmap', kind: 'ghost', go: () => App.home() }, { label: saved ? 'Save again' : 'Save my answers', go: () => markingFile().then(() => endOfTest(true)) }] });
}
if (REVIEW) document.documentElement.classList.add('review');
