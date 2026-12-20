import { useCallback, useEffect, useRef, useState } from "react";

export type AudioRepeat = "none" | "track";

export function useNoorAudio(onEnded?: () => void) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const onEndedRef = useRef(onEnded);
  const [url, setUrl] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [loop, setLoopState] = useState<AudioRepeat>("none");

  useEffect(() => { onEndedRef.current = onEnded; }, [onEnded]);
  const playUrl = useCallback((nextUrl: string) => {
    if (typeof window === "undefined") return;
    if (audioRef.current) audioRef.current.pause();
    const audio = new window.Audio(nextUrl);
    audio.playbackRate = rate;
    audio.addEventListener("timeupdate", () => setCurrentTime(audio.currentTime));
    audio.addEventListener("loadedmetadata", () => setDuration(audio.duration));
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audio.addEventListener("ended", () => {
      if (loop === "track") { audio.currentTime = 0; void audio.play(); return; }
      setPlaying(false); onEndedRef.current?.();
    });
    audioRef.current = audio;
    setUrl(nextUrl);
    void audio.play().catch(() => undefined);
  }, [loop, rate]);
  const toggle = useCallback(() => { if (!audioRef.current) return; if (audioRef.current.paused) void audioRef.current.play().catch(() => undefined); else audioRef.current.pause(); }, []);
  const stop = useCallback(() => audioRef.current?.pause(), []);
  const setRate = useCallback((next: number) => { setRateState(next); if (audioRef.current) audioRef.current.playbackRate = next; }, []);
  const setLoop = useCallback((next: AudioRepeat) => { setLoopState(next); }, []);
  const seekTo = useCallback((seconds: number) => { if (audioRef.current) audioRef.current.currentTime = seconds; }, []);

  return { url, playing, currentTime, duration, rate, loop, playUrl, toggle, stop, setRate, setLoop, seekTo };
}
