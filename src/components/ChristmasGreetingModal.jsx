import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X, Sparkles, Gift } from 'lucide-react';

const DEFAULT_BGM_SRC = '/assets/christmas-bgm.mp3';
const DEFAULT_HERO_IMAGE = '/assets/santa-greeting-hero.jpg';
const BGM_DURATION_MS = 16000;
const BGM_FADE_IN_MS = 500;
const BGM_FADE_START_MS = 14200;
const BGM_START_VOLUME = 0.15;
const BGM_TARGET_VOLUME = 0.6;

/**
 * Automatically plays the 16-second festive BGM clip (0:18–0:34) whenever the
 * modal opens, with a gentle 0.9s fade-in and 1.8s fade-out so playback starts
 * and ends smoothly with no abrupt cut or stutter.
 *
 * NOTE: Modern browsers (especially Incognito) block unmuted autoplay until the
 * user interacts with the page at least once. If blocked, this silently arms a
 * one-time listener to begin playback on the very first click/tap/keypress.
 */
const useAutoFestiveBgm = (
  isOpen,
  audioSrc = DEFAULT_BGM_SRC,
  onComplete = null,
  externalAudioRef = null
) => {
  const internalAudioRef = useRef(null);
  const audioRef = externalAudioRef || internalAudioRef;
  const fadeInIntervalRef = useRef(null);
  const fadeTimerRef = useRef(null);
  const fadeIntervalRef = useRef(null);
  const stopTimerRef = useRef(null);
  const unlockCleanupRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearTimers = useCallback(() => {
    if (fadeInIntervalRef.current) {
      window.clearInterval(fadeInIntervalRef.current);
      fadeInIntervalRef.current = null;
    }
    if (fadeTimerRef.current) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (stopTimerRef.current) {
      window.clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  }, []);

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current();
      unlockCleanupRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    clearUnlockListeners();
    clearTimers();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      if (audio.readyState > 0) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors while media resets
        }
      }
      audio.volume = BGM_TARGET_VOLUME;
    }
  }, [audioRef, clearUnlockListeners, clearTimers]);

  const handleTrackFinished = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    stopAudio();
    if (onCompleteRef.current) {
      onCompleteRef.current();
    }
  }, [stopAudio]);

  useEffect(() => {
    if (!isOpen || !audioSrc) {
      stopAudio();
      return undefined;
    }

    hasCompletedRef.current = false;
    let cancelled = false;

    const scheduleSmoothEnvelope = () => {
      clearTimers();

      // Gentle 0.5s fade-in from audible floor so music is heard immediately
      const inSteps = 10;
      const inStepMs = BGM_FADE_IN_MS / inSteps;
      let inStep = 0;
      fadeInIntervalRef.current = window.setInterval(() => {
        inStep += 1;
        const progress = inStep / inSteps;
        const nextVol = Math.min(
          BGM_TARGET_VOLUME,
          BGM_START_VOLUME + (BGM_TARGET_VOLUME - BGM_START_VOLUME) * progress
        );
        if (audioRef.current) {
          audioRef.current.volume = nextVol;
        }
        if (inStep >= inSteps && fadeInIntervalRef.current) {
          window.clearInterval(fadeInIntervalRef.current);
          fadeInIntervalRef.current = null;
        }
      }, inStepMs);

      // Gentle 1.8s fade-out at the end of the 16-second clip
      fadeTimerRef.current = window.setTimeout(() => {
        const outSteps = 18;
        const outStepMs = (BGM_DURATION_MS - BGM_FADE_START_MS) / outSteps;
        let outStep = 0;
        fadeIntervalRef.current = window.setInterval(() => {
          outStep += 1;
          const nextVol = Math.max(
            0,
            BGM_TARGET_VOLUME * (1 - outStep / outSteps)
          );
          if (audioRef.current) {
            audioRef.current.volume = nextVol;
          }
          if (outStep >= outSteps && fadeIntervalRef.current) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
        }, outStepMs);
      }, BGM_FADE_START_MS);

      stopTimerRef.current = window.setTimeout(() => {
        if (!cancelled) {
          handleTrackFinished();
        }
      }, BGM_DURATION_MS);
    };

    const tryPlay = () => {
      if (cancelled) return;
      const audio = audioRef.current;
      if (!audio) return;

      // If already started synchronously inside the floating button's click
      // handler, keep it playing smoothly and just arm the fade/close timers.
      if (!audio.paused && audio.currentTime < 1.5) {
        clearUnlockListeners();
        scheduleSmoothEnvelope();
        return;
      }

      clearTimers();
      if (audio.readyState > 0) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata finishes loading
        }
      }
      audio.volume = BGM_START_VOLUME;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (cancelled) {
              stopAudio();
              return;
            }
            clearUnlockListeners();
            scheduleSmoothEnvelope();
          })
          .catch(() => {
            // Browser autoplay policy blocked unmuted audio until first gesture
            if (cancelled || unlockCleanupRef.current) return;
            const handleUnlock = () => {
              clearUnlockListeners();
              tryPlay();
            };
            const events = ['pointerdown', 'click', 'keydown', 'touchstart', 'touchend'];
            events.forEach((evt) =>
              document.addEventListener(evt, handleUnlock, {
                once: true,
                capture: true,
                passive: true,
              })
            );
            unlockCleanupRef.current = () => {
              events.forEach((evt) =>
                document.removeEventListener(evt, handleUnlock, { capture: true })
              );
            };
          });
      } else {
        scheduleSmoothEnvelope();
      }
    };

    // Call immediately on mount to preserve any user-gesture activation token
    tryPlay();

    return () => {
      cancelled = true;
      clearUnlockListeners();
      clearTimers();
    };
  }, [isOpen, audioSrc, audioRef, clearTimers, clearUnlockListeners, stopAudio, handleTrackFinished]);

  // Stop audio strictly when the modal component truly unmounts
  useEffect(() => () => stopAudio(), [stopAudio]);

  return { audioRef, stopAudio, handleTrackFinished };
};

/**
 * Lightweight atmospheric overlay canvas rendering warm twinkling golden fairy
 * sparkles, drifting cinema bokeh, and soft falling snowflakes over the hero.
 */
const CinemaAtmosphereCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;
    if (reducedMotion) return undefined;

    let rafId = null;
    let width = canvas.offsetWidth || 800;
    let height = canvas.offsetHeight || 380;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = canvas.offsetWidth || 800;
      height = canvas.offsetHeight || 380;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Soft falling foreground snow
    const snow = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.1 + 0.9,
      vy: Math.random() * 0.65 + 0.35,
      vx: Math.random() * 0.4 + 0.15,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.55 + 0.25,
    }));

    // Warm golden twinkling bokeh/fairy sparkles (concentrated near tree & edges)
    const sparkles = Array.from({ length: 24 }, (_, idx) => {
      const nearTree = idx < 14;
      return {
        x: nearTree
          ? width * (0.64 + Math.random() * 0.28)
          : Math.random() * width,
        y: nearTree
          ? height * (0.1 + Math.random() * 0.78)
          : Math.random() * height * 0.9,
        r: nearTree ? Math.random() * 3.4 + 1.6 : Math.random() * 6 + 3,
        speed: Math.random() * 0.032 + 0.015,
        phase: Math.random() * Math.PI * 2,
        driftY: -(Math.random() * 0.18 + 0.06),
      };
    });

    let t = 0;
    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, width, height);

      // Draw warm golden bokeh sparkles
      for (let i = 0; i < sparkles.length; i += 1) {
        const s = sparkles[i];
        s.phase += s.speed;
        s.y += s.driftY;
        if (s.y < -12) s.y = height + 10;

        const twinkle = 0.28 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.72;
        const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 2.2);
        grad.addColorStop(0, `rgba(255, 248, 210, ${twinkle * 0.9})`);
        grad.addColorStop(0.45, `rgba(243, 206, 104, ${twinkle * 0.45})`);
        grad.addColorStop(1, 'rgba(212, 175, 55, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw delicate foreground snow
      for (let i = 0; i < snow.length; i += 1) {
        const f = snow[i];
        f.phase += 0.014;
        f.y += f.vy;
        f.x += Math.sin(f.phase) * f.vx;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha * (0.75 + Math.sin(t * 0.02 + f.phase) * 0.25)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (rafId === null) {
        rafId = requestAnimationFrame(render);
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    render();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return <canvas ref={canvasRef} className="xmas-atmosphere-canvas" aria-hidden="true" />;
};

/**
 * Festive Realistic Human Santa Greeting Modal.
 *
 * Dual-mode media hero:
 * 1. Optional looping HD human Santa video slot via `videoSrc` (e.g. "/assets/santa-greeting.mp4")
 *    and/or `webmSrc` ("/assets/santa-greeting.webm").
 * 2. Automatic cinema-grade fallback to the photorealistic human Santa hero image
 *    (`/assets/santa-greeting-hero.jpg`) with smooth Ken Burns camera motion, subtle
 *    pointer parallax, pulsing golden star topper glow, and live twinkling bokeh/snow.
 */
export const ChristmasGreetingModal = ({
  isOpen,
  onClose,
  videoSrc = null,
  webmSrc = null,
  posterSrc = DEFAULT_HERO_IMAGE,
  audioSrc = DEFAULT_BGM_SRC,
  audioRef: externalAudioRef = null,
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const { audioRef, stopAudio, handleTrackFinished } = useAutoFestiveBgm(
    isOpen,
    audioSrc,
    onClose,
    externalAudioRef
  );

  // Sync mount & reset fallback cleanly when opening (avoids setState in effect)
  if (isOpen && !shouldRender) {
    setShouldRender(true);
    setVideoFailed(false);
    setImageFailed(false);
  }

  const handleClose = useCallback(() => {
    stopAudio();
    onClose();
  }, [stopAudio, onClose]);

  // Smooth mount/unmount entrance and exit animations
  useEffect(() => {
    let timer;
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      timer = window.setTimeout(() => {
        setIsVisible(true);
        if (closeBtnRef.current) closeBtnRef.current.focus();
      }, 24);
    } else if (shouldRender) {
      timer = window.setTimeout(() => {
        setIsVisible(false);
      }, 0);
      const unmountTimer = window.setTimeout(() => {
        setShouldRender(false);
        const prev = previousFocusRef.current;
        if (prev && typeof prev.focus === 'function' && document.contains(prev)) {
          try {
            prev.focus();
          } catch {
            // Ignore focus restoration errors
          }
        }
      }, 290);
      return () => {
        window.clearTimeout(timer);
        window.clearTimeout(unmountTimer);
      };
    }
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [isOpen, shouldRender]);

  // Escape key dismissal & background scroll lock
  useEffect(() => {
    if (!isOpen) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  const handleStagePointerMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx * -10, y: ny * -6 });
  }, []);

  const handleStagePointerLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  if (!shouldRender) return null;

  const useVideoSlot = Boolean((videoSrc || webmSrc) && !videoFailed);

  return (
    <div
      className={`xmas-modal-backdrop ${isVisible ? 'is-open' : 'is-closing'}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="xmas-greeting-title"
      onClick={handleClose}
    >
      <div className="xmas-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* 16-second Festive BGM Track (only rendered internally if no shared audioRef) */}
        {audioSrc && !externalAudioRef && (
          <audio
            ref={audioRef}
            src={audioSrc}
            preload="auto"
            playsInline
            onEnded={handleTrackFinished}
            aria-hidden="true"
          />
        )}

        {/* Top-left festive season badge */}
        <div className="xmas-stage-badge" aria-hidden="true">
          <Sparkles size={12} />
          <span>Season of Hope &amp; Grace &bull; 2026</span>
        </div>

        {/* Top-right Close Control */}
        <div className="xmas-modal-controls">
          <button
            type="button"
            onClick={handleClose}
            className="xmas-control-btn xmas-close-icon-btn"
            aria-label="Close Christmas greeting"
            title="Close (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        {/* Dual-Mode Cinematic Media Stage */}
        <div
          className="xmas-media-stage"
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
        >
          {useVideoSlot ? (
            <video
              className="xmas-video-layer"
              autoPlay
              muted
              loop
              playsInline
              poster={posterSrc}
              onError={() => setVideoFailed(true)}
            >
              {webmSrc && <source src={webmSrc} type="video/webm" />}
              {videoSrc && <source src={videoSrc} type="video/mp4" />}
            </video>
          ) : imageFailed ? (
            <div className="xmas-fallback-stage">
              <div className="xmas-fallback-icon">
                <Gift size={40} />
              </div>
              <p style={{ margin: 0, color: '#f3e5ab', fontWeight: 600 }}>
                Joy, Peace &amp; Warmth This Christmas
              </p>
            </div>
          ) : (
            <div
              className="xmas-cinema-parallax"
              style={{
                transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              }}
            >
              <img
                src={posterSrc}
                alt="Santa Claus warmly waving beside a glowing Christmas tree"
                className="xmas-cinema-hero-img"
                decoding="async"
                fetchPriority="high"
                onError={() => setImageFailed(true)}
              />
              {/* Pulsing golden glow aligned over the Christmas tree star topper */}
              <div className="xmas-star-glow" aria-hidden="true" />
              {/* Warm ambient festive hearth light shimmer */}
              <div className="xmas-warm-shimmer" aria-hidden="true" />
            </div>
          )}

          {/* Live twinkling fairy sparkles, golden bokeh & falling snow */}
          <CinemaAtmosphereCanvas />

          <div className="xmas-stage-vignette" aria-hidden="true" />
        </div>

        {/* Festive Message Body */}
        <div className="xmas-modal-body">
          <h2 id="xmas-greeting-title" className="xmas-greeting-title">
            Wish You a Merry Christmas!
          </h2>

          <p className="xmas-greeting-message">
            May this blessed Christmas season fill your home with abundant joy,
            comforting peace, and the compassionate love of Jesus Christ. We are
            truly grateful to share faith, prayer, and living hope with you and
            your loved ones.
          </p>

          <blockquote className="xmas-scripture">
            &ldquo;Glory to God in the highest heaven, and on earth peace to
            those on whom his favor rests.&rdquo;
            <span className="xmas-scripture-ref">&mdash; Luke 2:14</span>
          </blockquote>

          <div className="xmas-modal-actions">
            <button
              ref={closeBtnRef}
              type="button"
              onClick={handleClose}
              className="xmas-cta-btn"
            >
              <Sparkles size={17} aria-hidden="true" />
              <span>Continue to Site</span>
            </button>
          </div>

          <p className="xmas-ministry-signoff">
            With warm blessings &bull; Compassionate Love of Calvary Ministries
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChristmasGreetingModal;
