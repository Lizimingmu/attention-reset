// AmbientScene — one soft orb with motion quiet enough to stop asking for attention.

const TAU = Math.PI * 2;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (p) => p * p * (3 - 2 * p);

const mix = (t, f1, f2, f3, p) =>
  Math.sin(t * f1 * TAU + p) * 0.6 +
  Math.sin(t * f2 * TAU + p * 1.7) * 0.3 +
  Math.sin(t * f3 * TAU + p * 2.3) * 0.1;

export class AmbientScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mode = 'idle'; // idle | session | still
    this.duration = 300;
    this.elapsed = 0; // seconds of scene time (frozen under reduced-motion)
    this.sessionStart = 0;
    this.motion = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.base = 0;
    this.w = 0;
    this.h = 0;
    this._raf = 0;
    this._last = 0;
    this._lastFrame = 0;
    this._buildSprites();
    this.resize();
  }

  setMode(mode, opts = {}) {
    this.mode = mode;
    this.duration = opts.duration || this.duration;
    if (mode === 'session') this.sessionStart = this.elapsed;
  }

  start() {
    if (this._raf) return;
    this._last = performance.now();
    const tick = (ts) => {
      this._raf = requestAnimationFrame(tick);
      if (ts - this._lastFrame < 1000 / 30) return;
      const dt = Math.min((ts - this._last) / 1000, 0.05);
      this._last = ts;
      this._lastFrame = ts;
      if (this.motion) this.elapsed += dt;
      this._update();
      this._draw();
    };
    this._raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this._raf);
    this._raf = 0;
  }

  // The session changes only slightly, so it cannot be read as a progress bar.
  activity() {
    switch (this.mode) {
      case 'idle': return 0.35;
      case 'still': return 0.25;
      default: {
        const p = clamp((this.elapsed - this.sessionStart) / this.duration, 0, 1);
        return 0.30 - 0.05 * smooth(p);
      }
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.base = Math.min(this.w, this.h) * 0.16;
  }

  // Pre-render soft sprites once (with blur) so per-frame work is just drawImage.
  _buildSprites() {
    const S = 1024;
    const t1 = document.createElement('canvas');
    t1.width = t1.height = S;
    const g = t1.getContext('2d');
    const c = S / 2;

    const glow = g.createRadialGradient(c, c, 0, c, c, S * 0.48);
    glow.addColorStop(0, 'rgba(159,176,196,0.10)');
    glow.addColorStop(0.55, 'rgba(159,176,196,0.05)');
    glow.addColorStop(1, 'rgba(159,176,196,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, S, S);

    const body = g.createRadialGradient(c, c, 0, c, c, S * 0.36);
    body.addColorStop(0, 'rgba(150,168,190,0.24)');
    body.addColorStop(0.6, 'rgba(105,122,145,0.12)');
    body.addColorStop(1, 'rgba(80,94,114,0)');
    g.fillStyle = body;
    g.fillRect(0, 0, S, S);

    const core = g.createRadialGradient(c, c, 0, c, c, S * 0.2);
    core.addColorStop(0, 'rgba(206,219,233,0.20)');
    core.addColorStop(0.6, 'rgba(160,176,196,0.07)');
    core.addColorStop(1, 'rgba(160,176,196,0)');
    g.fillStyle = core;
    g.fillRect(0, 0, S, S);

    this.orbSprite = document.createElement('canvas');
    this.orbSprite.width = this.orbSprite.height = S;
    const o = this.orbSprite.getContext('2d');
    o.filter = 'blur(30px)';
    o.drawImage(t1, 0, 0);
    o.filter = 'none';

  }

  _update() {
    const t = this.elapsed;
    const base = this.base;
    this.radius = base * (1 + 0.03 * mix(t, 1 / 47, 1 / 73, 1 / 109, 0.5));
    this.x = this.w * 0.5 + this.w * 0.012 * mix(t, 1 / 61, 1 / 83, 1 / 131, 1.1);
    this.y = this.h * 0.46 + this.h * 0.008 * mix(t, 1 / 53, 1 / 97, 1 / 127, 2.2);
  }

  _draw() {
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    const R = this.radius;
    const { x, y } = this;
    ctx.globalCompositeOperation = 'lighter';

    ctx.globalAlpha = 0.22;
    const halo = R * 2.4;
    ctx.drawImage(this.orbSprite, x - halo, y - halo, halo * 2, halo * 2);

    ctx.globalAlpha = 1;
    ctx.drawImage(this.orbSprite, x - R, y - R, R * 2, R * 2);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }
}
