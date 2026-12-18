/* Aria Halavati's pencil sketch, reconstructed as a suspended mobile.
   The gallery and the optional page background share this one renderer. */
(() => {
  'use strict';
  const { PI, sin, cos, min, max } = Math;
  const tau = 2 * PI;
  const day = { ink: '#16334c', soft: '#41657c', light: '#fffef7', copper: '#b94f22', gold: '#ed9551',
    shell: ['#fffefa', '#e7ece9', '#b6c7cb', '#7490a0', '#ced8d6'] };
  const night = { ink: '#c4e3ef', soft: '#85b3c9', light: '#112130', copper: '#ffa869', gold: '#ffe1a3',
    shell: ['#324e61', '#20394c', '#162d40', '#112131', '#395566'] };

  // Each row describes a strand from the edge of the large sphere outwards.
  // The triples give a height, a form and a scale relative to the thread spacing.
  const left = [
    [[.12, 'coil', .24], [.69, 'round', .22], [.89, 'bud', .25]],
    [[.06, 'bud', .31], [.30, 'round', .40], [.56, 'coil', .22], [.80, 'round', .32]],
    [[.18, 'round', .27], [.42, 'bud', .37], [.73, 'coil', .34]],
    [[.04, 'coil', .31], [.32, 'round', .49], [.65, 'bud', .42], [.94, 'round', .38]],
    [[.14, 'round', .42], [.53, 'coil', .3], [.85, 'bud', .24]],
    [[.08, 'bud', .3], [.36, 'coil', .36], [.68, 'round', .51], [.94, 'coil', .24]]
  ];
  const right = [
    [[.15, 'round', .28], [.33, 'coil', .17], [.78, 'bud', .32]],
    [[.05, 'coil', .24], [.27, 'bud', .3], [.47, 'round', .31], [.8, 'round', .44]],
    [[.14, 'round', .46], [.51, 'coil', .33], [.80, 'bud', .27]],
    [[.07, 'bud', .27], [.33, 'coil', .31], [.66, 'round', .42], [.96, 'coil', .3]],
    [[.16, 'coil', .25], [.44, 'round', .49], [.78, 'bud', .42]],
    [[.09, 'round', .35], [.32, 'bud', .27], [.59, 'coil', .27], [.92, 'round', .5]]
  ];

  window.createDrawingSurfaceScene = ({ context: ctx, artwork, side = 1 }) => {
    let palette, clock, unit, turn, grain;
    const threads = [];
    const vibrations = new Map();
    let held, centerX, centerY, globeRadius;

    // A plucked thread with fixed ends. Its initial displacement is a sum
    // of standing waves. Higher harmonics decay faster after release.
    function pluck(strand, xAt) {
      const state = vibrations.get(strand);
      if (!state) return xAt;
      const age = max(0, clock - state.released);
      if (age > 3) {
        vibrations.delete(strand);
        return xAt;
      }
      const amplitudes = state.modes.map((a, i) => a * state.pull *
        Math.exp(-age * (1.9 + i * .6)) * cos(age * state.frequency * (i + 1)));
      return t => {
        let x = xAt(t);
        for (let i = 0; i < amplitudes.length; i++) x += amplitudes[i] * sin((i + 1) * PI * t);
        return x;
      };
    }

    function grab(x, y, h) {
      if (Math.hypot(x - centerX, y - centerY) < globeRadius) return false;
      const t = max(.08, min(.92, y / h));
      let nearest, limit = min(42, .07 * unit);
      for (const thread of threads) {
        const distance = Math.abs(thread.xAt(t) - x);
        if (distance < limit) {
          nearest = thread;
          limit = distance;
        }
      }
      if (!nearest) return false;
      displace(nearest, t);
      return true;
    }

    function displace(thread, t) {
      const modes = Array.from({length: 8}, (_, i) =>
        2 * sin((i + 1) * PI * t) / (t * (1 - t) * (PI * (i + 1)) ** 2));
      held = { modes, pull: 0, frequency: thread.frequency, released: Infinity };
      vibrations.set(thread.strand, held);
    }

    function stroke(color, opacity, weight = 1) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = opacity;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
    function fill(color, opacity = 1) {
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.fill();
    }
    function circle(x, y, radius) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
    }

    // One static piece of paper. Reusing the grain avoids flicker while paused.
    function paper(w, h) {
      if (!grain) {
        const tile = document.createElement('canvas');
        tile.width = tile.height = 192;
        const c = tile.getContext('2d');
        const pixels = c.createImageData(192, 192);
        let seed = 386;
        for (let i = 0; i < pixels.data.length; i += 4) {
          seed = (1664525 * seed + 1013904223) >>> 0;
          const gray = seed & 0x04000000 ? 255 : 0;
          pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = gray;
          pixels.data[i + 3] = seed >>> 27;
        }
        c.putImageData(pixels, 0, 0);
        grain = ctx.createPattern(tile, 'repeat');
      }
      ctx.fillStyle = grain;
      ctx.globalAlpha = .24;
      ctx.fillRect(0, 0, w, h);
    }

    function jewel(x, y, radius) {
      circle(x, y, radius * 2.4);
      fill(palette.gold, .13);
      circle(x, y, radius);
      fill(palette.copper);
      circle(x - radius * .32, y - radius * .34, radius * .34);
      fill(palette.gold);
    }

    // The asymmetric wash and a fine inner rim give the filaments a glass shell.
    function shell(r, main) {
      const wash = ctx.createRadialGradient(-r * .34, -r * .42, r * .05, 0, 0, r);
      const positions = [0, .56, .84, .977, 1];
      palette.shell.forEach((color, i) => wash.addColorStop(positions[i], color));
      circle(0, 0, r);
      fill(wash, main ? .79 : .85);
      stroke(palette.ink, main ? .78 : .65, main ? 1.35 : .95);
      circle(0, 0, r * .982);
      stroke(palette.light, .82, main ? 2 : 1);
    }

    // The far half of the orbit passes behind the central spindle. A moving
    // copper bead and a short trace pick out the direction of rotation.
    function orbit(r, pitch, angle, front, main) {
      const start = front ? 0 : PI;
      const rise = r * sin(pitch);
      const x = t => r * cos(t);
      const y = t => rise * sin(t);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const t = start + PI * i / 80;
        ctx.lineTo(x(t), y(t));
      }
      stroke(palette.ink, front ? .94 : .48, main ? 1.6 : 1);
      if (!main) return;
      ctx.beginPath();
      for (let i = 1; i < 140; i++) {
        const t = start + PI * i / 140;
        const s = i % 10 ? .983 : .95;
        ctx.moveTo(x(t), y(t));
        ctx.lineTo(s * x(t), s * y(t));
      }
      stroke(palette.ink, front ? .67 : .32, .8);
      if ((sin(angle) >= 0) !== front) return;
      for (let i = 1; i < 20; i++) {
        circle(x(angle - .029 * i), y(angle - .029 * i), max(.5, r * .006) * (1 - i / 25));
        fill(palette.copper, (1 - i / 20) * .88);
      }
      jewel(x(angle), y(angle), max(3, r * .021));
    }

    // Rotate a family of curves on a genuine unit sphere, about its polar axis.
    // Split runs at the silhouette, so that a back rib recedes behind the core.
    function ribs(r, pitch, spin, front, main) {
      const count = main ? 64 : 14;
      const samples = main ? 80 : 24;
      const cp = cos(pitch), sp = sin(pitch);
      const paths = [new Path2D(), new Path2D()];
      for (let i = 0; i < count; i++) {
        const path = paths[i % (main ? 8 : 3) === 0 ? 1 : 0];
        const phi = i * tau / count;
        let pen = false;
        for (let j = 0; j <= samples; j++) {
          const u = PI * j / samples;
          const a = phi + spin + .74 * cos(u) + .20 * sin(3 * u - clock * .64 + phi * 2);
          const z = sin(u) * sin(a);
          const v = -cos(u);
          if ((z * cp - v * sp > 0) !== front) { pen = false; continue; }
          const x = r * sin(u) * cos(a);
          const y = r * (v * cp + z * sp);
          if (pen) path.lineTo(x, y);
          else path.moveTo(x, y);
          pen = true;
        }
      }
      ctx.strokeStyle = palette.ink;
      ctx.globalAlpha = front ? (main ? .36 : .5) : .15;
      ctx.lineWidth = main ? .7 : .68;
      ctx.stroke(paths[0]);
      ctx.globalAlpha = front ? .69 : .27;
      ctx.lineWidth = main ? 1.12 : .8;
      ctx.stroke(paths[1]);
      if (!main) return;

      // Fine parallel engravings, closer together towards the poles.
      ctx.beginPath();
      for (let j = 1; j < 42; j++) {
        const u = PI * j / 42, v = -cos(u), radial = sin(u);
        let pen = false;
        for (let i = 0; i <= 108; i++) {
          const a = tau * i / 108;
          const z = radial * sin(a);
          if ((z * cp - v * sp > 0) !== front) { pen = false; continue; }
          const x = r * radial * cos(a);
          const y = r * (v * cp + z * sp);
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        }
      }
      stroke(palette.soft, front ? .23 : .12, .65);
    }

    // A continuous bundle narrows at its waist, then unwinds with the opposite
    // handedness. Its ends are constrained to the two poles of the shell.
    function spindle(r, pitch, phase, main) {
      const count = main ? 36 : 8, samples = main ? 78 : 28;
      const half = r * cos(pitch);
      for (let i = 0; i < count; i++) {
        const offset = (i / (count - 1) - .5) * 2;
        ctx.beginPath();
        for (let j = 0; j <= samples; j++) {
          const t = 2 * j / samples - 1;
          const wave = PI * t;
          const envelope = sin(wave) * (.36 + .1 * cos(phase + wave));
          const angle = phase + 4.8 * t + offset * 1.6;
          const x = r * envelope * (.56 * sin(angle) + .38 * sin(phase - 2.9 * t));
          const y = half * t + r * envelope * .56 * cos(angle) * sin(pitch);
          ctx.lineTo(x, y);
        }
        stroke(i === 0 || i === count - 1 ? palette.copper : palette.ink,
          main ? .38 + .29 * offset * offset : .54, i % 5 === 0 ? 1.25 : .72);
      }
    }

    function sphere(x, y, r, pitch, roll, spin, phase, main) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(roll);
      shell(r, main);
      ribs(r, pitch, spin, false, main);
      orbit(r, pitch, spin * 1.8 + .64, false, main);
      spindle(r, pitch, phase, main);
      if (main) {
        for (const scale of [.08, .18, .24]) {
          ctx.beginPath();
          ctx.ellipse(0, 0, r * scale, r * scale * (.12 + .48 * Math.abs(sin(pitch))), 0, 0, tau);
          stroke(palette.ink, .86, scale === .24 ? 1.4 : .84);
        }
        jewel(0, 0, max(3.2, r * .025));
      }
      ribs(r, pitch, spin, true, main);
      orbit(r, pitch, spin * 1.8 + .64, true, main);
      ctx.restore();
    }

    // Spun seed pods and open coils follow the local tangent of their thread.
    function winding(xAt, y, radius, length, h, phase, coil) {
      const count = coil ? 3 : 15;
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        const steps = coil ? 92 : 36;
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          const a = phase + (coil ? 4.2 : .38) * tau * u + i * tau / count;
          const radiusAt = radius * sin(PI * u) ** 1.48;
          const bend = .27 * sin(tau * u) * sin(phase);
          const v = y + (u * 2 - 1) * length + .24 * radiusAt * sin(a);
          ctx.lineTo(xAt(v / h) + radiusAt * cos(a) + bend * radius, v);
        }
        stroke(i === 0 && !coil ? palette.copper : palette.ink, i % 3 ? .42 : .76, i % 3 ? .73 : 1.13);
      }
    }

    function strings(w, h, cx, r, direction, library) {
      const edge = direction < 0 ? 0 : w;
      const space = (edge - cx) * direction - r;
      if (space <= 0) return;
      const n = min(library.length, max(2, Math.round(space / max(56, unit * .128))));
      const interval = space / n;
      const size = min(interval, unit * .16);
      for (let i = 0; i < n; i++) {
        const strand = library[i];
        const phase = i * 2.4 + (direction > 0 ? 2.4 : .3);
        const swing = sin(clock * .43 + phase);
        const base = cx + direction * (r + (i + .52) * interval);
        const near = (i + (direction > 0 ? 1 : 0)) % 3;
        const depth = [.74, 1, .52][near];
        const xAt = pluck(strand, t => base + size * (.08 * swing + .09 * sin(turn + phase)
          + .17 * sin(t * 6.1 + i * .6 + clock * .31)
          + .075 * cos(t * 16.7 - clock * .49 + phase)));
        threads.push({ strand, xAt, frequency: 7 + 4 * depth });
        ctx.beginPath();
        for (let j = 0; j <= 100; j++) ctx.lineTo(xAt(j / 100), h * j / 100);
        stroke(palette.ink, depth * .78, .95);
        for (let j = 0; j < strand.length; j++) {
          const [original, type, scale] = strand[j];
          const t = original + .038 * sin(clock * .51 + phase + original * 2) + .02 * sin(turn + phase);
          const x = xAt(t), y = h * t;
          const radius = scale * size * (.66 + depth * .38);
          const roll = -Math.atan((xAt(t + .02) - xAt(t - .02)) / (.04 * h));
          const spin = phase + j * 2.3 + clock * (j % 2 ? .46 : -.48) + turn * depth;
          if (type === 'round') {
            sphere(x, y, radius, .24 + .16 * sin(spin), roll, spin, spin, false);
          } else {
            winding(xAt, y, radius * .87, radius * (type === 'coil' ? 1.85 : 1.72), h, spin, type === 'coil');
          }
        }
        const t = .5 + .52 * sin(clock * .32 + phase);
        jewel(xAt(t), t * h, max(1.3, size * .022));
      }
    }

    // Two strings recede behind the globe. Their visible length depends on
    // the frame, leaving room for larger hanging forms in portrait.
    function behind(cx, r, h, sign) {
      const strand = sign;
      const phase = clock * .4 + sign * 2;
      const xAt = pluck(strand, t => cx + r * (sign * .7 + .075 * sin(t * 10 + phase)
        + .06 * sin(turn * .6 + phase + t * 4)));
      threads.push({ strand, xAt, frequency: 9.5 });
      ctx.beginPath();
      for (let j = 0; j <= 100; j++) ctx.lineTo(xAt(j / 100), h * j / 100);
      stroke(palette.soft, .55, .9);
      const room = h * .5 - r * .8;
      const size = min(.16 * r, .22 * room);
      const a = room * (.42 + .08 * sin(phase));
      const b = h - room * (.42 - .08 * sin(phase));
      const y = sign > 0 ? a : b;
      sphere(xAt(y / h), y, size, .24, .12 * sin(phase), phase, -phase, false);
      winding(xAt, sign > 0 ? b : a, size * .72, size * 1.7, h, -phase, sign > 0);
    }

    // A silk ribbon, gathered at the pole. The outer end continues off paper.
    function tether(cx, cy, r, sign, pitch, roll, h) {
      const y0 = sign * r * cos(pitch);
      const x = cx - y0 * sin(roll), y = cy + y0 * cos(roll);
      const length = sign < 0 ? y : h - y;
      const count = artwork ? 24 : 9;
      for (let i = 0; i < count; i++) {
        const strand = i / count - .5;
        ctx.beginPath();
        for (let j = 0; j <= 48; j++) {
          const t = 1.1 * j / 48;
          const phase = 3.6 * t + clock * .72 + sign + turn * .76;
          const band = sin(phase + strand * 2.6) * .17 + sin(.56 * phase + sign) * .18;
          ctx.lineTo(x + r * band * sin(t * 1.6), y + sign * t * length);
        }
        stroke(i === 1 ? palette.copper : palette.ink, .35, i % 6 ? .7 : 1.35);
      }
    }

    return {
      grab,
      pull(dx) {
        if (held) held.pull = .23 * unit * Math.tanh(dx / (.23 * unit));
      },
      release() {
        if (held) held.released = clock;
        held = null;
      },
      pluckThread() {
        if (held || threads.length < 2) return;
        displace(threads[1], .45);
        held.pull = unit * .09;
        held.released = clock;
        held = null;
      },
      reset() {
        vibrations.clear();
        held = null;
      },
      render(w, h, scroll, time, marginFade, view = {}) {
        if (!w || !h) return;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.lineCap = ctx.lineJoin = 'round';
        palette = view.dark ? night : day;
        clock = time * (artwork ? 1 : .34);
        turn = (view.turn || 0) + scroll * 1.4;
        unit = min(w, h);
        threads.length = 0;
        const radius = min(w * .335, h * .367);
        const cx = w * (artwork ? .5 : .5 + side * .24) + unit * .012 * sin(clock * .37);
        const cy = h * (.50 + .015 * sin(clock * .53) - scroll * .06);
        centerX = cx;
        centerY = cy;
        globeRadius = radius;
        const pitch = .215 + .12 * sin(clock * .46) + (view.tilt || 0);
        const roll = -.097 + .14 * sin(clock * .29 + turn);
        const spin = .15 * clock + turn;
        strings(w, h, cx, radius, -1, left);
        strings(w, h, cx, radius, 1, right);
        if (artwork) {
          behind(cx, radius, h, -1);
          behind(cx, radius, h, 1);
        }
        sphere(cx, cy, radius, pitch, roll, spin, .65 * clock + turn + 1, true);
        tether(cx, cy, radius, -1, pitch, roll, h);
        tether(cx, cy, radius, 1, pitch, roll, h);
        if (artwork) paper(w, h);
        else {
          ctx.globalCompositeOperation = 'destination-in';
          ctx.globalAlpha = .25;
          ctx.fillStyle = marginFade;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();
      }
    };
  };
})();
