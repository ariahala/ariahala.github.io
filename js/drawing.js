/* The gallery has its own stage. The opt-in homepage backdrop uses the same scene. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  const canvas = document.getElementById('drawing');
  const context = canvas.getContext('2d');
  if (!context || !window.createDrawingSurfaceScene) return;
  const scene = window.createDrawingSurfaceScene({ context, artwork: true });
  const image = document.getElementById('original-sketch');
  const sketch = document.getElementById('show-sketch');
  const toggle = document.getElementById('surface-motion-toggle');
  const playback = document.querySelector('.playback');
  const speed = document.getElementById('motion-speed');
  const hint = document.getElementById('gesture-hint');
  const expand = document.getElementById('expand-art');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const view = { turn: 0, tilt: 0, dark: false };
  let paused = reduced.matches;
  let previous = 0, elapsed = 0, frame = 0;
  let width, height, drag, thread, velocity = 0;

  // Preserve the phase across pauses, device rotations and sketch comparisons.
  function draw() {
    view.dark = document.documentElement.dataset.theme === 'dark';
    scene.render(width, height, 0, elapsed, null, view);
  }
  function tick(now) {
    frame = 0;
    if (canvas.hidden || document.hidden) return;
    if (!paused) {
      const dt = previous ? Math.min((now - previous) / 1000, .06) : 0;
      previous = now;
      elapsed += dt * Number(speed.value);
      if (!drag) {
        view.turn += velocity * dt;
        velocity *= Math.exp(-3.8 * dt);
      }
    }
    draw();
    if (!paused) schedule();
  }
  function schedule() {
    if (!frame && !canvas.hidden && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function resize() {
    if (canvas.hidden) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4000000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
    schedule();
  }
  function setPaused(value) {
    paused = value;
    previous = velocity = 0;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.title = paused ? 'Resume motion' : 'Pause motion';
    toggle.setAttribute('aria-label', toggle.title);
    schedule();
  }
  function setSketch(show) {
    canvas.hidden = show;
    image.hidden = !show;
    sketch.setAttribute('aria-pressed', String(show));
    sketch.querySelector('span').textContent = show ? 'View animation' : 'Original sketch';
    playback.hidden = show;
    hint.hidden = false;
    hint.textContent = show ? 'Pencil on paper' : 'Drag the sphere or pull a thread';
    previous = velocity = 0;
    resize();
  }
  toggle.addEventListener('click', () => setPaused(!paused));
  sketch.addEventListener('click', () => setSketch(!canvas.hidden));
  speed.addEventListener('input', () => {
    document.querySelector('.playback output').textContent = speed.value + '×';
    speed.style.setProperty('--level', (speed.value - speed.min) * 100 / (speed.max - speed.min) + '%');
    speed.setAttribute('aria-valuetext', speed.value + ' times normal speed');
  });
  const clampTilt = n => Math.min(.95, Math.max(-.95, n));
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = e;
    thread = scene.grab(e.offsetX, e.offsetY, height);
    velocity = 0;
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.pointerId !== e.pointerId) return;
    if (thread) {
      scene.pull(e.clientX - drag.clientX);
      schedule();
      return;
    }
    const scale = 4 / Math.min(width, height);
    const delta = (e.clientX - drag.clientX) * scale;
    view.turn += delta;
    view.tilt = clampTilt(view.tilt + (e.clientY - drag.clientY) * scale);
    const rate = delta * 1000 / Math.max(8, e.timeStamp - drag.timeStamp);
    velocity = .55 * velocity + .45 * Math.max(-5, Math.min(5, rate));
    drag = e;
    schedule();
  });
  canvas.addEventListener('lostpointercapture', e => {
    if (drag?.pointerId !== e.pointerId) return;
    if (thread) scene.release();
    if (paused || reduced.matches || e.timeStamp - drag.timeStamp > 80) velocity = 0;
    drag = null;
  });
  canvas.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ') setPaused(!paused);
    else if (e.key === 'ArrowLeft') view.turn -= .2;
    else if (e.key === 'ArrowRight') view.turn += .2;
    else if (e.key === 'ArrowUp') view.tilt = clampTilt(view.tilt - .1);
    else if (e.key === 'ArrowDown') view.tilt = clampTilt(view.tilt + .1);
    else if (e.key.toLowerCase() === 'p') scene.pluckThread();
    else if (e.key === 'Home') {
      view.turn = view.tilt = velocity = 0;
      scene.reset();
    }
    else return;
    e.preventDefault();
    schedule();
  });

  function expandView(active) {
    main.classList.toggle('expanded', active);
    expand.title = active ? 'Exit fullscreen' : 'Enter fullscreen';
    expand.setAttribute('aria-label', expand.title);
    document.querySelector('.nav-main').inert = active;
    resize();
  }
  expand.addEventListener('click', async () => {
    const active = !main.classList.contains('expanded');
    expandView(active);
    // Keep an edge-to-edge view on browsers without native fullscreen.
    if (active && main.requestFullscreen) await main.requestFullscreen().catch(() => {});
    if (!active && document.fullscreenElement === main) await document.exitFullscreen();
  });
  document.addEventListener('fullscreenchange', () => expandView(document.fullscreenElement === main));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.fullscreenElement && main.classList.contains('expanded')) expandView(false);
  });
  document.addEventListener('visibilitychange', () => {
    previous = 0;
    if (!document.hidden) schedule();
  });
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  new MutationObserver(schedule).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  new ResizeObserver(resize).observe(canvas.parentElement);
  document.addEventListener('DOMContentLoaded', () => {
    const theme = document.querySelector('.theme-toggle');
    if (theme) document.querySelector('.art-bar').append(theme);
  });
  sketch.hidden = expand.hidden = false;
  setSketch(false);
  setPaused(paused);
})();
