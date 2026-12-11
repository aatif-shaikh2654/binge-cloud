"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Automatically hides player overlay controls after a short period of inactivity.
 * Keeps controls visible while hovered or when a sheet/menu is pinned open.
 */
export function useAutoHideControls(delayMs = 3200, isPinned = false) {
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoveringControlsRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearTimer();
    if (isPinned || isHoveringControlsRef.current) return;
    timerRef.current = setTimeout(() => {
      setVisible(false);
    }, delayMs);
  }, [clearTimer, delayMs, isPinned]);

  const reveal = useCallback(() => {
    setVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    if (isPinned) {
      clearTimer();
      return;
    }
    scheduleHide();
    return clearTimer;
  }, [isPinned, scheduleHide, clearTimer]);

  const onControlsMouseEnter = useCallback(() => {
    isHoveringControlsRef.current = true;
    clearTimer();
    setVisible(true);
  }, [clearTimer]);

  const onControlsMouseLeave = useCallback(() => {
    isHoveringControlsRef.current = false;
    scheduleHide();
  }, [scheduleHide]);

  return {
    controlsVisible: visible || isPinned,
    revealControls: reveal,
    onControlsMouseEnter,
    onControlsMouseLeave,
  };
}
