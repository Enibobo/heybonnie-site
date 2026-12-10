// Bonnie waitlist page. Plain JavaScript port of the "Waitlist" board in the design canvas.

// Where invite requests are sent. Leave empty until a form service or Bonnie's own
// server is chosen: the form then says so instead of pretending to save the email.
// It receives a POST with JSON {"email": "..."} and should answer 2xx.
const WAITLIST_ENDPOINT = 'https://formspree.io/f/mqpbpzyz';

(function () {
  const A = 'assets/';
  const imgs = ['hanger', 'dress', 'sneaker', 'bag', 'heel', 'sunglasses', 'hat', 'sweater', 'sparkle'].map((n) => A + n + '.webp');
  const tints = ['#fff8b4', '#f1e2f4', '#fdd3d0', '#dcf1f3', '#ffd4bd', '#fff8b4', '#f1e2f4', '#fdd3d0', '#dcf1f3'];
  const words = ['style', 'wardrobe', 'clothes', 'shoes', 'kit'];
  const days = ['day.', 'wedding.', 'Monday.', 'date night.', 'gallery opening.', 'birthday.', 'work trip.', 'dinner.'];

  const state = { email: '', joined: false, sound: true, sending: false, error: '' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const pieceTimes = () => { const n = 9, start = 0.6, span = 3.7; return Array.from({ length: n }, (_, i) => start + i * span / n); };
  const pStep = 3.7 / imgs.length, wStep = 3.7 / words.length;

  function stageHTML() {
    const times = pieceTimes();
    const pieces = imgs.map((img, i) => {
      const dur = (i === imgs.length - 1 ? pStep + 0.05 : pStep).toFixed(2) + 's';
      const delay = times[i].toFixed(2) + 's';
      return `<div class="wl-pc" style="background:${tints[i]};animation-duration:${dur};animation-delay:${delay}"><img src="${img}" alt="" style="animation-delay:${delay}"></div>`;
    }).join('');
    const ws = words.map((t, i) => {
      const delay = (i === 0 ? 0 : 0.6 + i * wStep).toFixed(2) + 's';
      const dur = (i === 0 ? 0.6 + wStep : i === words.length - 1 ? wStep + 0.3 : wStep).toFixed(2) + 's';
      return `<span class="wl-w" style="animation-duration:${dur};animation-delay:${delay}">${t}</span>`;
    }).join('');
    return `<div class="wl-stage"><div class="wl-slot"><div class="wl-slot-in">${pieces}
      <img class="wl-screen" src="${A}today-screen.webp" alt="Bonnie's Today screen: your twin dressed in a camel coat, black knit and cream trousers for an office day and a gallery opening">
      <div class="wl-frost"></div></div>
      <span class="wl-side-in wl-your" aria-hidden="true">Your</span>
      <span class="wl-side-in wl-words" aria-hidden="true">${ws}</span>
    </div></div>`;
  }

  function formHTML() {
    if (state.joined) {
      const bits = imgs.map((img, i) => {
        const a = -Math.PI * (0.08 + 0.84 * i / (imgs.length - 1));
        const d = 190 + (i % 3) * 70;
        const dx = Math.round(Math.cos(a) * d) + 'px', dy = Math.round(Math.sin(a) * d - 60) + 'px';
        const r = ((i % 2 ? 1 : -1) * (16 + i * 8)) + 'deg';
        return `<img class="wl-bit" src="${img}" alt="" style="--dx:${dx};--dy:${dy};--r:${r};animation-delay:${(i * 0.035).toFixed(2)}s">`;
      }).join('');
      return `<div role="status" class="wl-done"><span class="tick" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span><span class="msg">You're on the list. Watch out for your invite soon.</span></div>${bits}`;
    }
    return `<form class="wl-box" id="join" novalidate>
      <label for="wl-email" class="sr">Email address</label>
      <input id="wl-email" class="wl-in" type="email" name="email" autocomplete="email" required placeholder="Your email" value="${esc(state.email)}">
      <button type="submit" class="wl-btn"${state.sending ? ' disabled' : ''}>Request an invite</button>
    </form>${state.error ? `<p class="wl-err" role="alert">${esc(state.error)}</p>` : ''}`;
  }

  function runHTML() {
    const dayItems = days.map((t, i) => `<span class="wl-cyc" style="animation-delay:${(8.4 + i * 1.8).toFixed(2)}s">${t}</span>`).join('');
    return stageHTML() + `
    <div class="wl-fade" aria-hidden="true"></div>
    <header class="wl-rise wl-header">
      <a class="logo" href="./" aria-label="Bonnie home"><video src="${A}bonnie-mark.mp4" autoplay muted loop playsinline aria-hidden="true"></video><span class="word" aria-hidden="true">Bonnie</span></a>
    </header>
    <footer class="wl-rise wl-note">
      <p>Bonnie is in private beta.</p>
      <nav aria-label="Privacy"><a href="privacy.html">Privacy policy</a></nav>
    </footer>
    <section class="wl-glass wl-copy">
      <div class="wl-col">
        <h1 class="wl-h1">
          <span class="sr">Your wardrobe, styled around your day.</span>
          <span aria-hidden="true">
          <span class="wl-row"><span class="wl-uL" style="animation-delay:7.95s">Your</span> <span class="wl-g wl-pop" style="background:#fff8b4;animation-delay:7.50s"><img src="${A}hanger.webp" alt=""></span> <span class="wl-uR" style="animation-delay:7.95s">wardrobe,</span></span>
          <span class="wl-row"><span class="wl-uR wl-grey" style="animation-delay:8.20s">styled around</span> <span class="wl-uR" style="animation-delay:8.35s">your</span></span>
          <span class="wl-row"><span class="wl-g wl-pop" style="background:#f1e2f4;animation-delay:7.68s"><img src="${A}sparkle.webp" alt=""></span> <span class="wl-days">${dayItems}</span></span>
          </span>
        </h1>
        <div class="wl-act">
          <div class="wl-formwrap" id="formwrap">${formHTML()}</div>
          <p class="wl-onemail">One email when your invite is ready. Nothing else.</p>
          <p class="wl-mnote"><span class="wl-mbeta">Bonnie is in private beta.</span><a href="privacy.html">Privacy policy</a></p>
        </div>
      </div>
    </section>`;
  }

  const run = document.getElementById('run');
  const formwrap = () => document.getElementById('formwrap');
  function renderAll() { run.innerHTML = runHTML(); }
  function renderForm() { const w = formwrap(); if (w) w.innerHTML = formHTML(); }

  // Form
  run.addEventListener('input', (e) => { if (e.target.id === 'wl-email') state.email = e.target.value; });
  run.addEventListener('submit', async (e) => {
    if (e.target.id !== 'join') return;
    e.preventDefault();
    const email = state.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { state.error = 'Please enter your email address.'; renderForm(); focusInput(); return; }
    if (!WAITLIST_ENDPOINT) { state.error = 'Invites open very soon. Please check back here in a few days.'; renderForm(); return; }
    state.sending = true; state.error = ''; renderForm();
    try {
      const r = await fetch(WAITLIST_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ email }) });
      if (!r.ok) throw new Error(String(r.status));
      state.joined = true; state.sending = false; renderForm();
      if (state.sound) chime();
    } catch (err) {
      state.sending = false; state.error = 'That did not go through. Please try again in a moment.'; renderForm(); focusInput();
    }
  });
  function focusInput() { const i = document.getElementById('wl-email'); if (i) i.focus(); }

  // Sound
  let ctx = null, started = false;
  let t0 = performance.now();
  function audio() {
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(t, freq, dur, vol, type) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  function swell(t, dur) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(2400, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(t); s.stop(t + dur);
  }
  function score(skip) {
    if (!audio()) return; skip = skip || 0; const t = ctx.currentTime + 0.05 - skip;
    const at = (x) => x >= skip;
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 880, 1046.5];
    pieceTimes().forEach((s, i) => { if (!at(s)) return; tone(t + s, notes[i], 0.35, 0.09, 'sine'); tone(t + s, notes[i] * 2, 0.18, 0.025, 'triangle'); });
    if (at(4.4)) tone(t + 4.4, 392, 0.9, 0.06, 'sine');
    if (at(5.6)) swell(t + 5.6, 1.8);
    if (at(7.3)) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(t + 7.3 + i * 0.07, f, 1.4, 0.06, 'sine'));
    [8.3, 9.05, 9.8].forEach((s, i) => at(s) && tone(t + s, [659.25, 783.99, 1046.5][i], 0.4, 0.04, 'sine'));
  }
  function chime() {
    if (!audio()) return; const t = ctx.currentTime + 0.02;
    [659.25, 783.99, 987.77, 1318.5, 1567.98].forEach((f, i) => { tone(t + i * 0.06, f, 0.9, 0.07, 'sine'); tone(t + i * 0.06, f * 2, 0.3, 0.02, 'triangle'); });
  }
  // Browsers only play sound after a tap, click or key press. On iPhone that has to be a
  // finished tap (touchend or click), and the sound has to start inside that tap.
  const playing = () => !!(state.sound && ctx && ctx.state === 'running');
  function primeInGesture() {
    const c = audio(); if (!c) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try { // a silent blip played inside the tap unlocks Safari's audio
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
    } catch (e) {}
    return c;
  }
  const unlockEvents = ['pointerup', 'touchend', 'click', 'keydown'];
  function unlock(e) {
    if (e && e.target && e.target.closest && e.target.closest('#sound')) return; // the sound button handles itself
    if (!state.sound || started) return;
    // Once the opening has played there is nothing left to hear: leave the button showing
    // sound off, so a tap on it replays the opening with music.
    if ((performance.now() - t0) / 1000 > 10.5) { detach(); return; }
    const c = primeInGesture(); if (!c) return;
    c.resume().then(() => {
      if (c.state !== 'running' || started || !state.sound) return;
      started = true; detach(); paintSound();
      score((performance.now() - t0) / 1000);
    }).catch(() => {});
  }
  function detach() { unlockEvents.forEach((ev) => window.removeEventListener(ev, unlock, true)); }
  unlockEvents.forEach((ev) => window.addEventListener(ev, unlock, true));

  const soundBtn = document.getElementById('sound');
  function paintSound() {
    const on = playing();
    const label = on ? 'Turn sound off' : 'Turn sound on';
    soundBtn.setAttribute('aria-pressed', String(on));
    soundBtn.setAttribute('aria-label', label); soundBtn.title = label;
    document.getElementById('sound-on').hidden = !on;
    document.getElementById('sound-off').hidden = on;
  }
  soundBtn.addEventListener('click', () => {
    if (playing()) { state.sound = false; try { ctx.suspend(); } catch (e) {} paintSound(); return; }
    // Turning sound on replays the opening with its music, as in the design.
    state.sound = true; started = true; detach();
    const c = primeInGesture(); if (!c) return;
    c.resume().then(() => {
      paintSound();
      run.innerHTML = '';
      setTimeout(() => { renderAll(); score(0); }, 40);
    }).catch(() => {});
  });

  // Cursor trail of clothes
  const main = document.getElementById('main'), fx = document.getElementById('fx');
  let prevP = null, lastP = null, speed = 0, k = 0, live = 0;
  const fxOk = () => { try { return matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  main.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (!fxOk()) return;
    const r = main.getBoundingClientRect(), p = { x: Math.round(e.clientX - r.left), y: Math.round(e.clientY - r.top) }, now = performance.now(), pv = prevP;
    prevP = { x: p.x, y: p.y, t: now };
    if (!pv) return;
    const v = Math.hypot(p.x - pv.x, p.y - pv.y) / Math.max(8, now - pv.t);
    speed = speed * 0.7 + v * 0.3;
    const gap = 34 + Math.min(speed, 3) * 14;
    if (lastP && Math.hypot(p.x - lastP.x, p.y - lastP.y) < gap) return;
    lastP = p;
    if (live >= 28) return;
    const sc = Math.max(0.55, Math.min(1.8, 0.55 + speed * 0.45));
    const life = Math.round(Math.max(520, 1100 - speed * 160));
    const i = k++ % imgs.length;
    const el = document.createElement('span');
    el.className = 'wl-tr';
    el.style.cssText = `left:${p.x}px;top:${p.y}px;background:${tints[i]};--r:${(i % 2 ? 1 : -1) * (10 + (i * 7) % 20)}deg;--s:${sc.toFixed(2)};animation-duration:${life}ms`;
    el.innerHTML = `<img src="${imgs[i]}" alt="">`;
    fx.appendChild(el); live++;
    setTimeout(() => { el.remove(); live--; }, life + 60);
  });

  // Browsers only allow sound after a tap, so the site opens on a short "Enter Bonnie"
  // screen. That tap unlocks sound and starts the opening with its music.
  const gate = document.getElementById('gate');
  detach();
  paintSound();
  document.getElementById('enter').addEventListener('click', () => {
    const c = primeInGesture();
    const go = () => {
      started = true; t0 = performance.now();
      main.classList.remove('wl-gated'); gate.classList.add('out');
      setTimeout(() => gate.remove(), 600);
      renderAll(); paintSound();
      if (c && c.state === 'running') score(0);
    };
    if (c) c.resume().then(go, go); else go();
  });
})();
