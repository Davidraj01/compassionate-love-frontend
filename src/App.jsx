import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SiteContentProvider } from './context/SiteContentContext';
import { AppRoutes } from './routes/AppRoutes';
import { ChristmasSnowCanvas } from './components/ChristmasSnowCanvas';
import { ChristmasGreetingModal } from './components/ChristmasGreetingModal';
import { ChristmasGreetingButton } from './components/ChristmasGreetingButton';
import './styles/index.css';
import './styles/components.css';
import './styles/admin.css';
import './styles/christmas.css';

const CHRISTMAS_BGM_SRC = '/assets/christmas-bgm.mp3';
const CHRISTMAS_HERO_SRC = '/assets/santa-greeting-hero.jpg';

/**
 * Mounts the Christmas Celebration Experience (snowfall, opening greeting modal,
 * and bottom-left Tree & Bell replay button) exclusively on public routes.
 *
 * Shows the greeting popup once per page load/visit (never re-opening while
 * navigating between internal routes) and replays instantly with sound whenever
 * the user clicks the bottom-left Tree & Bell emblem.
 */
function ChristmasExperience() {
  const { pathname } = useLocation();
  const isAdminRoute =
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/adminLogin';

  const [isGreetingOpen, setIsGreetingOpen] = useState(false);
  const hasAutoOpenedRef = useRef(false);
  const bgmAudioRef = useRef(null);

  // Preload realistic Santa hero image so the popup opens instantaneously with zero flash
  useEffect(() => {
    if (isAdminRoute) return;
    const img = new Image();
    img.src = CHRISTMAS_HERO_SRC;
  }, [isAdminRoute]);

  // Open the greeting popup once on initial page load (public routes only)
  useEffect(() => {
    if (isAdminRoute || hasAutoOpenedRef.current) return undefined;

    const timer = window.setTimeout(() => {
      if (!hasAutoOpenedRef.current) {
        hasAutoOpenedRef.current = true;
        setIsGreetingOpen(true);
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [isAdminRoute]);

  const handleCloseGreeting = useCallback(() => {
    setIsGreetingOpen(false);
    const audio = bgmAudioRef.current;
    if (audio) {
      audio.pause();
      if (audio.readyState > 0) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors while media is resetting
        }
      }
    }
  }, []);

  // Trigger audio synchronously inside the click gesture so sound plays immediately
  // in every browser (including Incognito Chrome and iOS Safari)
  const handleOpenGreeting = useCallback(() => {
    const audio = bgmAudioRef.current;
    if (audio) {
      if (audio.readyState > 0) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors while media is resetting
        }
      }
      audio.volume = 0.15;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
    setIsGreetingOpen(true);
  }, []);

  if (isAdminRoute) return null;

  return (
    <>
      <audio
        ref={bgmAudioRef}
        src={CHRISTMAS_BGM_SRC}
        preload="auto"
        playsInline
        onEnded={handleCloseGreeting}
        aria-hidden="true"
      />
      <ChristmasSnowCanvas showToggle={false} />
      <ChristmasGreetingButton
        onClick={handleOpenGreeting}
        isModalOpen={isGreetingOpen}
      />
      <ChristmasGreetingModal
        isOpen={isGreetingOpen}
        onClose={handleCloseGreeting}
        posterSrc={CHRISTMAS_HERO_SRC}
        audioSrc={CHRISTMAS_BGM_SRC}
        audioRef={bgmAudioRef}
        // Optional looping 3D video slot (auto-falls back to realistic Santa hero if missing):
        // videoSrc="/assets/santa-greeting.mp4"
        // webmSrc="/assets/santa-greeting.webm"
      />
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteContentProvider>
          <AppRoutes />
          <ChristmasExperience />
        </SiteContentProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
