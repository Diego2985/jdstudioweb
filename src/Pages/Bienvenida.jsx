import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '../Assets/LogoNeon.svg';
import './Bienvenida.css';

const welcomeAudioByLanguage = {
  es: '/audio/Bienvenido-es.mp3',
  en: '/audio/Welcome-en.mp3',
  pt: '/audio/Bem-vindo-pt.mp3',
};

const MAX_NO_AUDIO_WAIT_MS = 10000;
const MAX_PLAYBACK_WAIT_MS = 9000;
const EXIT_TRANSITION_MS = 750;

function getWelcomeAudio() {
  const language =
    typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'es';

  if (language.startsWith('es')) {
    return welcomeAudioByLanguage.es;
  }
  if (language.startsWith('en')) {
    return welcomeAudioByLanguage.en;
  }
  if (language.startsWith('pt')) {
    return welcomeAudioByLanguage.pt;
  }

  return welcomeAudioByLanguage.es;
}

function clearTimer(timerRef) {
  if (timerRef.current !== null) {
    window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }
}

function Bienvenida() {
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const autoplayTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const playbackWatchdogRef = useRef(null);
  const navigationTimerRef = useRef(null);
  const playbackPendingRef = useRef(false);
  const userInitiatedPlaybackRef = useRef(false);
  const isExitingRef = useRef(false);
  const [showAudioControl, setShowAudioControl] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const beginExit = useCallback(() => {
    if (isExitingRef.current) {
      return;
    }

    isExitingRef.current = true;
    clearTimer(autoplayTimerRef);
    clearTimer(fallbackTimerRef);
    clearTimer(playbackWatchdogRef);

    if (audioRef.current) {
      audioRef.current.pause();
    }

    setIsExiting(true);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    navigationTimerRef.current = window.setTimeout(
      () => navigate('/'),
      prefersReducedMotion ? 0 : EXIT_TRANSITION_MS
    );
  }, [navigate]);

  const startPlaybackWatchdog = useCallback(() => {
    clearTimer(fallbackTimerRef);

    if (playbackWatchdogRef.current === null) {
      playbackWatchdogRef.current = window.setTimeout(
        beginExit,
        MAX_PLAYBACK_WAIT_MS
      );
    }
  }, [beginExit]);

  const handlePlaybackStarted = useCallback(() => {
    if (isExitingRef.current) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      return;
    }

    playbackPendingRef.current = false;
    userInitiatedPlaybackRef.current = false;
    setIsStarting(false);
    setPlaybackError(false);
    setShowAudioControl(false);
    startPlaybackWatchdog();
  }, [startPlaybackWatchdog]);

  const showAudioFallback = useCallback((hasError = false) => {
    if (isExitingRef.current) {
      return;
    }

    playbackPendingRef.current = false;
    setIsStarting(false);
    setPlaybackError(hasError && userInitiatedPlaybackRef.current);
    setShowAudioControl(true);
  }, []);

  const playWelcomeAudio = useCallback((userInitiated = false) => {
    const audio = audioRef.current;

    if (
      !audio ||
      isExitingRef.current ||
      playbackPendingRef.current ||
      !audio.paused
    ) {
      return;
    }

    playbackPendingRef.current = true;
    userInitiatedPlaybackRef.current = userInitiated;
    setIsStarting(true);
    setPlaybackError(false);

    try {
      audio.currentTime = 0;
      const playRequest = audio.play();

      if (playRequest && typeof playRequest.then === 'function') {
        playRequest
          .then(handlePlaybackStarted)
          .catch(() => {
            if (!isExitingRef.current && audio.paused) {
              showAudioFallback(true);
            }
          });
      }
    } catch {
      showAudioFallback(true);
    }
  }, [handlePlaybackStarted, showAudioFallback]);

  useEffect(() => {
    const audio = audioRef.current;

    fallbackTimerRef.current = window.setTimeout(
      beginExit,
      MAX_NO_AUDIO_WAIT_MS
    );
    autoplayTimerRef.current = window.setTimeout(
      () => playWelcomeAudio(false),
      0
    );

    return () => {
      clearTimer(autoplayTimerRef);
      clearTimer(fallbackTimerRef);
      clearTimer(playbackWatchdogRef);
      clearTimer(navigationTimerRef);
      playbackPendingRef.current = false;

      if (audio) {
        audio.pause();
      }
    };
  }, [beginExit, playWelcomeAudio]);

  return (
    <section
      className={`bienvenida${isExiting ? ' bienvenida--exiting' : ''}`}
      aria-label="Bienvenida a JD Studio Web"
    >
      <div className="bienvenida__glow" aria-hidden="true" />
      <div className="bienvenida__content">
        <div className="bienvenida__emblem">
          <span className="bienvenida__orbit bienvenida__orbit--primary" aria-hidden="true" />
          <span className="bienvenida__orbit bienvenida__orbit--secondary" aria-hidden="true" />
          <div className="bienvenida__particles" aria-hidden="true">
            <span className="bienvenida__particle bienvenida__particle--one" />
            <span className="bienvenida__particle bienvenida__particle--two" />
            <span className="bienvenida__particle bienvenida__particle--three" />
            <span className="bienvenida__particle bienvenida__particle--four" />
            <span className="bienvenida__particle bienvenida__particle--five" />
            <span className="bienvenida__particle bienvenida__particle--six" />
          </div>
          <img className="bienvenida__logo" src={logo} alt="JD Studio Web" />
        </div>
        <div className="bienvenida__identity">
          <h1 className="bienvenida__title">
            <span>JD</span>{' '}
            <span className="bienvenida__title-accent">STUDIO</span>{' '}
            <span>WEB</span>
          </h1>
          <p className="bienvenida__subtitle">
            DESARROLLO WEB | DISEÑO | SOLUCIONES DIGITALES
          </p>
        </div>
        <audio
          ref={audioRef}
          src={getWelcomeAudio()}
          preload="auto"
          hidden
          aria-hidden="true"
          tabIndex="-1"
          onPlay={handlePlaybackStarted}
          onEnded={beginExit}
          onError={() => showAudioFallback(true)}
        />
        {showAudioControl && !isExiting && (
          <div className="bienvenida__audio-control">
            <button
              className="bienvenida__audio-button"
              type="button"
              onClick={() => playWelcomeAudio(true)}
              disabled={isStarting}
              aria-busy={isStarting}
            >
              <svg
                className="bienvenida__audio-icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M11 5 6 9H3v6h3l5 4V5Z"
                  fill="currentColor"
                  stroke="none"
                />
                <path
                  d="M15.5 8.5a5 5 0 0 1 0 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M18 5.5a9 9 0 0 1 0 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span>Activar experiencia sonora</span>
            </button>
            <span className="bienvenida__audio-note">
              Escuchá nuestra bienvenida
            </span>
            {playbackError && (
              <span className="bienvenida__audio-error" role="status">
                No se pudo iniciar el audio.
              </span>
            )}
          </div>
        )}
      </div>
      <div className="bienvenida__exit-overlay" aria-hidden="true" />
    </section>
  );
}

export default Bienvenida;
