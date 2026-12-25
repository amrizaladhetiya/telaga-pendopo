import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import { DETECTED_LOCAL_AUDIO } from 'virtual:telaga-audio';

/**
 * Optional local audio controller.
 * Renders nothing unless music is enabled AND a locally supplied licensed audio file exists.
 * Never fetches copyrighted external audio or triggers 404 requests.
 */
export function AudioControl() {
  const configuredSource = weddingConfig.music.enabled
    ? weddingConfig.music.filePath || DETECTED_LOCAL_AUDIO
    : null;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  if (!configuredSource || hasError) {
    return null;
  }

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={configuredSource}
        loop
        preload="none"
        onError={() => setHasError(true)}
      />
      <button
        type="button"
        className="scene-utility-btn"
        onClick={togglePlayback}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Hentikan musik latar' : 'Putar musik latar'}
        title={`${weddingConfig.music.trackTitle} — ${weddingConfig.music.artistCredit}`}
      >
        {isPlaying ? <Volume2 size={15} strokeWidth={1.6} /> : <VolumeX size={15} strokeWidth={1.6} />}
        <span>{isPlaying ? 'Musik aktif' : 'Putar musik'}</span>
      </button>
    </>
  );
}
