(() => {
  'use strict';

  // Transparent engineering streamlines and restrained pointer-reactive controls.
  // Calling init() again releases all previous listeners and observers first.
  let dispose = () => {};

  function init() {
    dispose();
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const cleanups = [];
    const scenes = [];
    let paused = document.body.classList.contains('motion-paused');
    let reduced = motionQuery.matches;
    let hidden = document.hidden;
    let frame = 0;
    let previous = 0;
    let clock = 0;
    let destroyed = false;

    function on(target, event, handler, options) {
      target.addEventListener(event, handler, options);
      cleanups.push(() => target.removeEventListener(event, handler, options));
    }

    function point(curve, t) {
      const a = 1 - t;
      return {
        x: a * a * a * curve[0].x + 3 * a * a * t * curve[1].x + 3 * a * t * t * curve[2].x + t * t * t * curve[3].x,
        y: a * a * a * curve[0].y + 3 * a * a * t * curve[1].y + 3 * a * t * t * curve[2].y + t * t * t * curve[3].y
      };
    }

    function path(ctx, curve) {
      ctx.beginPath();
      ctx.moveTo(curve[0].x, curve[0].y);
      ctx.bezierCurveTo(curve[1].x, curve[1].y, curve[2].x, curve[2].y, curve[3].x, curve[3].y);
    }

    function paint(scene, time) {
      if (!scene.width || !scene.height) return;
      const { ctx, width: w, height: h, ratio } = scene;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const influence = reduced ? 0 : 1;
      scene.pointer.x += (scene.target.x - scene.pointer.x) * 0.055;
      scene.pointer.y += (scene.target.y - scene.pointer.y) * 0.055;
      const px = scene.pointer.x * influence;
      const py = scene.pointer.y * influence;
      const tide = Math.sin(time * 0.00012) * h * 0.012;
      const isNetwork = scene.variant === 'network' || scene.variant === 'constellation';
      const rails = isNetwork ? 9 : 7;

      // Faint continuous rails sweep through the composition, with more activity
      // toward the image side of a hero so the copy remains the visual priority.
      for (let i = 0; i < rails; i += 1) {
        const band = i / (rails - 1);
        const drift = Math.sin(time * 0.00015 + i * 0.42) * h * 0.011;
        const curve = [
          { x: -w * 0.14, y: h * (0.66 + band * 0.29) + tide },
          { x: w * (0.25 + px * 0.045), y: h * (0.95 - band * 0.1 + py * 0.05) + drift },
          { x: w * (0.66 + px * 0.03), y: h * (0.1 + band * 0.35 + py * 0.045) - tide },
          { x: w * 1.16, y: h * (0.17 + band * 0.41) + drift }
        ];
        const gradient = ctx.createLinearGradient(0, 0, w, 0);
        gradient.addColorStop(0, 'rgba(152,180,192,0.012)');
        gradient.addColorStop(0.35, 'rgba(152,180,192,0.05)');
        gradient.addColorStop(0.72, i === 3 ? 'rgba(226,78,84,0.23)' : 'rgba(150,194,209,0.17)');
        gradient.addColorStop(1, 'rgba(152,180,192,0.055)');
        ctx.strokeStyle = gradient;
        ctx.lineWidth = i === 3 ? 1.05 : 0.7;
        path(ctx, curve);
        ctx.stroke();

        if (i === 2 || i === 3 || i === 5) {
          ctx.save();
          ctx.translate(0, 4);
          ctx.globalAlpha = 0.32;
          ctx.lineWidth = 0.5;
          path(ctx, curve);
          ctx.stroke();
          ctx.restore();
        }

        const progress = ((time * (0.000022 + i * 0.0000015)) + i * 0.139) % 1;
        const t = 0.08 + progress * 0.84;
        const end = point(curve, t);
        const red = i === 3;
        // A short illuminated segment gives a directional flow, without a field
        // of distracting particles or any suggestion of live measurement data.
        for (let j = 0; j < 7; j += 1) {
          const from = point(curve, Math.max(0, t - (7 - j) * 0.0035));
          const to = point(curve, Math.max(0, t - (6 - j) * 0.0035));
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.strokeStyle = red ? `rgba(234,80,86,${0.035 + j * 0.025})` : `rgba(161,214,230,${0.025 + j * 0.018})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        if (i % 2 === 1) {
          const glow = ctx.createRadialGradient(end.x, end.y, 0, end.x, end.y, red ? 15 : 11);
          glow.addColorStop(0, red ? 'rgba(239,91,93,0.19)' : 'rgba(138,201,221,0.13)');
          glow.addColorStop(1, 'rgba(100,150,170,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(end.x, end.y, red ? 15 : 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = red ? 'rgba(244,143,145,0.6)' : 'rgba(187,227,238,0.42)';
          ctx.beginPath();
          ctx.arc(end.x, end.y, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
        if (isNetwork && i % 3 === 0) {
          const node = point(curve, 0.3 + band * 0.45);
          ctx.strokeStyle = 'rgba(174,202,214,0.16)';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 8 + Math.sin(time * 0.0005 + i) * 1.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    function moving() {
      return !destroyed && !paused && !reduced && !hidden && scenes.some(scene => scene.visible);
    }

    function tick(now) {
      frame = 0;
      if (!moving()) return;
      if (!previous) previous = now - 34;
      const delta = now - previous;
      if (delta >= 32) {
        clock += Math.min(delta, 100);
        previous = now;
        scenes.forEach(scene => { if (scene.visible) paint(scene, clock); });
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      if (moving()) {
        if (!frame) { previous = 0; frame = requestAnimationFrame(tick); }
      } else {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        scenes.forEach(scene => { if (scene.visible) paint(scene, clock); });
      }
    }

    const intersection = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const scene = scenes.find(item => item.canvas === entry.target);
        if (scene) scene.visible = entry.isIntersecting;
      });
      sync();
    }, { rootMargin: '80px', threshold: 0 }) : null;

    document.querySelectorAll('canvas.fluid-canvas').forEach(canvas => {
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;
      const host = canvas.parentElement;
      const scene = {
        canvas, ctx, width: 0, height: 0, ratio: 1, visible: true,
        variant: canvas.dataset.fluidVariant || '',
        pointer: { x: 0, y: 0 }, target: { x: 0, y: 0 }
      };
      canvas.setAttribute('aria-hidden', 'true');
      scenes.push(scene);
      function measure() {
        const rect = canvas.getBoundingClientRect();
        scene.width = Math.max(0, rect.width);
        scene.height = Math.max(0, rect.height);
        scene.ratio = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.round(scene.width * scene.ratio);
        canvas.height = Math.round(scene.height * scene.ratio);
        paint(scene, clock);
      }
      if ('ResizeObserver' in window) {
        const resize = new ResizeObserver(measure);
        resize.observe(canvas);
        cleanups.push(() => resize.disconnect());
      } else on(window, 'resize', measure, { passive: true });
      if (host) {
        on(host, 'pointermove', event => {
          if (!finePointer.matches || reduced || paused) return;
          const rect = canvas.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          scene.target.x = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
          scene.target.y = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
        }, { passive: true });
        on(host, 'pointerleave', () => { scene.target.x = 0; scene.target.y = 0; }, { passive: true });
      }
      measure();
      if (intersection) intersection.observe(canvas);
    });

    const buttons = [...document.querySelectorAll('[data-reactive]')];
    function resetButton(button) {
      button.style.setProperty('--pointer-x', '50%');
      button.style.setProperty('--pointer-y', '50%');
      button.style.setProperty('--magnetic-x', '0px');
      button.style.setProperty('--magnetic-y', '0px');
    }
    buttons.forEach(button => {
      on(button, 'pointermove', event => {
        if (!finePointer.matches || reduced || paused) return;
        const rect = button.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        button.style.setProperty('--pointer-x', `${(x * 100).toFixed(2)}%`);
        button.style.setProperty('--pointer-y', `${(y * 100).toFixed(2)}%`);
        button.style.setProperty('--magnetic-x', `${((x - 0.5) * 6).toFixed(2)}px`);
        button.style.setProperty('--magnetic-y', `${((y - 0.5) * 6).toFixed(2)}px`);
      }, { passive: true });
      on(button, 'pointerleave', () => resetButton(button), { passive: true });
      on(button, 'blur', () => resetButton(button));
      resetButton(button);
    });

    on(motionQuery, 'change', () => { reduced = motionQuery.matches; buttons.forEach(resetButton); sync(); });
    on(finePointer, 'change', () => { if (!finePointer.matches) buttons.forEach(resetButton); });
    on(window, 'bbe:motion', event => { paused = Boolean(event.detail && event.detail.paused); if (paused) buttons.forEach(resetButton); sync(); });
    on(document, 'visibilitychange', () => { hidden = document.hidden; sync(); });
    sync();

    dispose = () => {
      destroyed = true;
      if (frame) cancelAnimationFrame(frame);
      if (intersection) intersection.disconnect();
      cleanups.forEach(cleanup => cleanup());
      buttons.forEach(resetButton);
      scenes.forEach(scene => {
        scene.ctx.setTransform(1, 0, 0, 1, 0, 0);
        scene.ctx.clearRect(0, 0, scene.canvas.width, scene.canvas.height);
      });
    };
    return dispose;
  }

  window.BBELFluid = { init, destroy: () => dispose() };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else init();
})();
