import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useCallback, useEffect, useRef, useState } from "react";

export type AudioRepeat = "none" | "track";

export function useNoorAudio(onEnded?: () => void) {
  const player = useAudioPlayer(undefined, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const [url, setUrl] = useState<string | null>(null);
  const [rate, setRateState] = useState(1);
  const [loop, setLoopState] = useState<AudioRepeat>("none");
  const onEndedRef = useRef(onEnded);

  useEffect(() => { onEndedRef.current = onEnded; }, [onEnded]);
  useEffect(() => { void setAudioModeAsync({ shouldPlayInBackground: true, playsInSilentMode: true, interruptionMode: "doNotMix" }); }, []);
  useEffect(() => {
    if (!status.didJustFinish) return;
    if (loop === "track") { void player.seekTo(0).then(() => player.play()); return; }
    onEndedRef.current?.();
  }, [loop, player, status.didJustFinish]);

  const playUrl = useCallback((nextUrl: string, name: string) => {
    setUrl(nextUrl);
    player.replace({ uri: nextUrl, name });
    player.setActiveForLockScreen(true, { title: name, artist: "نور – NOOR", albumTitle: "القرآن الكريم" });
    player.setPlaybackRate(rate);
    player.play();
  }, [player, rate]);
  const toggle = useCallback(() => status.playing ? player.pause() : player.play(), [player, status.playing]);
  const stop = useCallback(() => player.pause(), [player]);
  const setRate = useCallback((next: number) => { setRateState(next); player.setPlaybackRate(next); }, [player]);
  const setLoop = useCallback((next: AudioRepeat) => setLoopState(next), []);
  const seekTo = useCallback((seconds: number) => void player.seekTo(seconds), [player]);

  return { url, playing: status.playing, currentTime: status.currentTime, duration: status.duration, rate, loop, playUrl, toggle, stop, setRate, setLoop, seekTo };
}
