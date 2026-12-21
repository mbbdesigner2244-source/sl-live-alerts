import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const RadioContext = createContext(null);

export function RadioProvider({ children }) {
  const audioRef = useRef(null);
  const [stations, setStations] = useState([]);
  const [currentStation, setCurrentStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Ensure single persistent <audio> element exists at App root
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.crossOrigin = 'anonymous';
    audioRef.current = audio;

    const onPlaying = () => {
      setIsPlaying(true);
      setIsBuffering(false);
      setErrorMsg('');
    };
    const onPause = () => {
      setIsPlaying(false);
      setIsBuffering(false);
    };
    const onWaiting = () => setIsBuffering(true);
    const onError = () => {
      setIsPlaying(false);
      setIsBuffering(false);
      setErrorMsg('offline');
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('error', onError);
    };
  }, []);

  const pauseRadio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    setIsPlaying(false);
    setIsBuffering(false);
  }, []);

  const stopRadio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.src = '';
    }
    setCurrentStation(null);
    setIsPlaying(false);
    setIsBuffering(false);
    setErrorMsg('');
  }, []);

  const playStation = useCallback((station) => {
    const audio = audioRef.current;
    if (!audio || !station?.url) return;

    setCurrentStation(station);
    setErrorMsg('');
    setIsBuffering(true);

    if (audio.src !== station.url) {
      audio.src = station.url;
    }

    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsBuffering(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsBuffering(false);
        setErrorMsg('offline');
      });
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentStation) return;
    if (isPlaying) {
      audio.pause();
    } else {
      playStation(currentStation);
    }
  }, [currentStation, isPlaying, playStation]);

  const playNext = useCallback(() => {
    if (!stations.length || !currentStation) return;
    const idx = stations.findIndex((s) => s.id === currentStation.id);
    const next = stations[(idx + 1) % stations.length];
    if (next) playStation(next);
  }, [stations, currentStation, playStation]);

  const playPrev = useCallback(() => {
    if (!stations.length || !currentStation) return;
    const idx = stations.findIndex((s) => s.id === currentStation.id);
    const prev = stations[(idx - 1 + stations.length) % stations.length];
    if (prev) playStation(prev);
  }, [stations, currentStation, playStation]);

  // Lock-screen & notification controls via Media Session API
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (!currentStation) {
      navigator.mediaSession.metadata = null;
      return;
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentStation.name,
        artist: 'SL Live Alerts · Live Radio',
        album: 'Sri Lanka FM',
        artwork: currentStation.favicon
          ? [{ src: currentStation.favicon, sizes: '192x192', type: 'image/png' }]
          : [{ src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
      });
      navigator.mediaSession.setActionHandler('play', () => playStation(currentStation));
      navigator.mediaSession.setActionHandler('pause', () => pauseRadio());
      navigator.mediaSession.setActionHandler('previoustrack', playPrev);
      navigator.mediaSession.setActionHandler('nexttrack', playNext);
    } catch {}
  }, [currentStation, playStation, pauseRadio, playPrev, playNext]);

  return (
    <RadioContext.Provider
      value={{
        stations,
        setStations,
        currentStation,
        isPlaying,
        isBuffering,
        errorMsg,
        playStation,
        togglePlay,
        pauseRadio,
        stopRadio,
        playNext,
        playPrev,
      }}
    >
      {children}
    </RadioContext.Provider>
  );
}

export function useRadio() {
  return useContext(RadioContext);
}
