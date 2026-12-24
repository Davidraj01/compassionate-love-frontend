import React, { useEffect, useRef, useState } from 'react';
import { Snowflake, Pause } from 'lucide-react';

/**
 * Generates a soft radial-gradient snowflake sprite on an offscreen canvas.
 * Drawing pre-baked sprites runs at silky 60fps compared to per-flake shadowBlur
 * or CSS blur filters on mobile GPUs.
 */
const createFlakeSprite = (size, innerAlpha = 0.95) => {
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  const half = size / 2;

  const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(255, 255, 255, ${innerAlpha})`);
  grad.addColorStop(0.38, `rgba(240, 248, 255, ${innerAlpha * 0.72})`);
  grad.addColorStop(0.7, `rgba(216, 236, 255, ${innerAlpha * 0.28})`);
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  sctx.fillStyle = grad;
  sctx.beginPath();
  sctx.arc(half, half, half, 0, Math.PI * 2);
  sctx.fill();
  return sprite;
};

const createFlake = (width, height, layer, scatterY = false) => {
  // 0 = far, 1 = mid, 2 = near (slightly blurred larger flakes)
  if (layer === 0) {
    return {
      layer,
      x: Math.random() * width,
      y: scatterY ? Math.random() * height : -12 - Math.random() * 40,
      radius: Math.random() * 1.1 + 1.0,
      speedY: Math.random() * 0.45 + 0.35,
      swayAmp: Math.random() * 0.25 + 0.12,
      swayFreq: Math.random() * 0.008 + 0.004,
      phase: Math.random() * Math.PI * 2,
      baseAlpha: Math.random() * 0.28 + 0.24,
      twinkleSpeed: Math.random() * 0.015 + 0.006,
      twinklePhase: Math.random() * Math.PI * 2,
    };
  }

  if (layer === 1) {
    return {
      layer,
      x: Math.random() * width,
      y: scatterY ? Math.random() * height : -18 - Math.random() * 60,
      radius: Math.random() * 1.6 + 2.0,
      speedY: Math.random() * 0.7 + 0.8,
      swayAmp: Math.random() * 0.48 + 0.28,
      swayFreq: Math.random() * 0.012 + 0.006,
      phase: Math.random() * Math.PI * 2,
      baseAlpha: Math.random() * 0.28 + 0.45,
      twinkleSpeed: Math.random() * 0.02 + 0.008,
      twinklePhase: Math.random() * Math.PI * 2,
    };
  }

  return {
    layer,
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -28 - Math.random() * 80,
    radius: Math.random() * 2.4 + 3.6,
    speedY: Math.random() * 0.95 + 1.35,
    swayAmp: Math.random() * 0.75 + 0.42,
    swayFreq: Math.random() * 0.014 + 0.008,
    phase: Math.random() * Math.PI * 2,
    baseAlpha: Math.random() * 0.26 + 0.55,
    twinkleSpeed: Math.random() * 0.018 + 0.007,
    twinklePhase: Math.random() * Math.PI * 2,
  };
};

const getTargetCount = (width, mode) => {
  if (mode === 'paused') return 0;
  const isMobile = width < 768;
  if (mode === 'heavy') {
    return isMobile ? 88 : 180;
  }
  return isMobile ? 64 : 136;
};

/**
 * Global layered winter snowfall overlay using HTML5 Canvas.
 * Renders 3 depth layers with gentle sine-wave wind drift and twinkling opacity.
 * Automatically scales down for mobile and respects prefers-reduced-motion.
 */
export const ChristmasSnowCanvas = ({ showToggle = true }) => {
  const canvasRef = useRef(null);
  const [snowMode, setSnowMode] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'paused'
        : 'normal';
    }
    return 'normal';
  });

  // Sync if OS reduced-motion setting changes dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => {
      if (event.matches) setSnowMode('paused');
    };
    if (mq.addEventListener) {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const sprites = [
      createFlakeSprite(16, 0.85), // far crisp micro-flake
      createFlakeSprite(24, 0.92), // mid soft flake
      createFlakeSprite(40, 0.82), // near softly blurred flake
    ];

    let animationFrameId = null;
    let resizeTimeoutId = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = [];
    let isTabVisible = !document.hidden;

    const configureCanvasSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedFlakes = (mode) => {
      const total = getTargetCount(width, mode);
      const next = [];
      for (let i = 0; i < total; i += 1) {
        const roll = i / Math.max(total, 1);
        const layer = roll < 0.46 ? 0 : roll < 0.8 ? 1 : 2;
        next.push(createFlake(width, height, layer, true));
      }
      flakes = next;
    };

    configureCanvasSize();

    if (snowMode === 'paused') {
      ctx.clearRect(0, 0, width, height);
      return undefined;
    }

    seedFlakes(snowMode);

    const speedMultiplier = snowMode === 'heavy' ? 1.18 : 1;
    let tick = 0;

    const render = () => {
      if (!isTabVisible) {
        animationFrameId = null;
        return;
      }

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // Gentle global wind oscillation
      const globalWind = Math.sin(tick * 0.004) * 0.32;

      for (let i = 0; i < flakes.length; i += 1) {
        const f = flakes[i];
        f.phase += f.swayFreq;
        f.twinklePhase += f.twinkleSpeed;

        f.x += Math.sin(f.phase) * f.swayAmp + globalWind * (0.4 + f.layer * 0.35);
        f.y += f.speedY * speedMultiplier;

        if (f.y > height + 20) {
          const reset = createFlake(width, height, f.layer, false);
          f.x = reset.x;
          f.y = reset.y;
          f.phase = reset.phase;
        }
        if (f.x > width + 24) f.x = -20;
        if (f.x < -24) f.x = width + 20;

        const twinkle = 0.78 + Math.sin(f.twinklePhase) * 0.22;
        const alpha = Math.min(1, f.baseAlpha * twinkle);
        const diameter = f.radius * (f.layer === 2 ? 3.2 : 2.5);
        const sprite = sprites[f.layer];

        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, f.x - diameter / 2, f.y - diameter / 2, diameter, diameter);
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (animationFrameId === null && isTabVisible) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const handleResize = () => {
      if (resizeTimeoutId) window.clearTimeout(resizeTimeoutId);
      resizeTimeoutId = window.setTimeout(() => {
        configureCanvasSize();
        seedFlakes(snowMode);
      }, 160);
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (resizeTimeoutId) window.clearTimeout(resizeTimeoutId);
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    };
  }, [snowMode]);

  const cycleSnowMode = () => {
    setSnowMode((prev) => {
      if (prev === 'normal') return 'heavy';
      if (prev === 'heavy') return 'paused';
      return 'normal';
    });
  };

  const modeLabel =
    snowMode === 'normal' ? 'Snow' : snowMode === 'heavy' ? 'Heavy' : 'Snow Off';

  return (
    <>
      <canvas
        ref={canvasRef}
        className="xmas-snow-canvas"
        aria-hidden="true"
      />
      {showToggle && (
        <button
          type="button"
          onClick={cycleSnowMode}
          className={`xmas-snow-toggle ${snowMode === 'paused' ? 'is-paused' : ''} ${snowMode === 'heavy' ? 'is-heavy' : ''}`}
          aria-label={`Snowfall mode: ${modeLabel}. Click to change.`}
          title={`Toggle snowfall (${modeLabel})`}
        >
          {snowMode === 'paused' ? (
            <Pause size={13} className="xmas-snow-toggle-icon" aria-hidden="true" />
          ) : (
            <Snowflake size={13} className="xmas-snow-toggle-icon" aria-hidden="true" />
          )}
          <span>{modeLabel}</span>
        </button>
      )}
    </>
  );
};

export default ChristmasSnowCanvas;
