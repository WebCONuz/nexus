"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useEffectEvent, useState } from "react";
import { useDiscoveriesStore } from "@/features/discoveries";
import { useSettingsStore } from "@/features/settings";
import { useAddressSearch } from "@/shared/hooks";
import { createSoundEngine, type SoundEngine } from "./model/engine";
import { getTone } from "./model/tones";

const CONTROLS = "a, button, [role=option], [role=menuitemradio]";

/** Plays what the sound settings allow. Nothing is created before the first click or key press. */
export function SoundSystem() {
  return (
    <Suspense fallback={null}>
      <Sound />
    </Suspense>
  );
}

function Sound() {
  const volume = useSettingsStore((state) => state.masterVolume / 100);
  const ambient = useSettingsStore((state) => state.ambientSound);
  const interfaceSounds = useSettingsStore((state) => state.interfaceSounds);
  const tone = getTone(usePathname(), new URLSearchParams(useAddressSearch()));
  const [engine, setEngine] = useState<SoundEngine>();
  const wanted = volume > 0 && (ambient || interfaceSounds);

  const onGesture = useEffectEvent((event: Event) => {
    if (!wanted) return;
    const current = engine ?? createSoundEngine(tone);
    if (!engine) {
      current.setVolume(volume);
      setEngine(current);
    }
    // Browsers also suspend a context that was made before a real gesture, such as Escape.
    current.setAwake(true);
    const onControl = event.target instanceof Element && event.target.closest(CONTROLS);
    if (interfaceSounds && event.type === "click" && onControl) current.play("tap");
  });

  useEffect(() => {
    const listener = (event: Event) => onGesture(event);
    // Capture: some controls stop their events from bubbling.
    document.addEventListener("click", listener, true);
    document.addEventListener("keydown", listener, true);
    return () => {
      document.removeEventListener("click", listener, true);
      document.removeEventListener("keydown", listener, true);
    };
  }, []);

  useEffect(() => engine?.setVolume(volume), [engine, volume]);
  useEffect(() => engine?.setAmbience(ambient), [engine, ambient]);
  useEffect(() => engine?.setTone(tone), [engine, tone]);

  useEffect(() => {
    if (!engine) return;
    const onVisibility = () => engine.setAwake(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [engine]);

  useEffect(() => {
    if (!engine || !interfaceSounds) return;
    return useDiscoveriesStore.subscribe((state, previous) => {
      const added =
        state.saved.length > previous.saved.length ||
        state.favouriteIds.length > previous.favouriteIds.length;
      if (added) engine.play("save");
    });
  }, [engine, interfaceSounds]);

  return null;
}
