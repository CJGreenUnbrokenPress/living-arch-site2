/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import { useEffect, useRef, useState } from 'react';

export interface GamepadCallbacks {
  onNavigate?: (dx: number, dy: number) => void;
  onConfirm?: () => void; // Button 0 (A / Cross)
  onCancel?: () => void; // Button 1 (B / Circle)
  onButtonX?: () => void; // Button 2 (X / Square)
  onButtonY?: () => void; // Button 3 (Y / Triangle)
  onBumpLeft?: () => void; // Button 4 (LB / L1)
  onBumpRight?: () => void; // Button 5 (RB / R1)
  onStart?: () => void; // Button 9 (Start / Options)
}

export function triggerGamepadRumble(
  duration: number = 140,
  weakMagnitude: number = 0.35,
  strongMagnitude: number = 0.55
): void {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  try {
    const pads = navigator.getGamepads();
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      const actuator = (
        pad as Gamepad & {
          vibrationActuator?: {
            playEffect?: (
              type: string,
              params: {
                startDelay: number;
                duration: number;
                weakMagnitude: number;
                strongMagnitude: number;
              }
            ) => Promise<unknown>;
          };
        }
      ).vibrationActuator;
      if (actuator && typeof actuator.playEffect === 'function') {
        actuator
          .playEffect('dual-rumble', {
            startDelay: 0,
            duration,
            weakMagnitude,
            strongMagnitude,
          })
          .catch(() => {});
      }
    }
  } catch {
    // Ignore unsupported rumble environments cleanly
  }
}

export function useGamepad(callbacks: GamepadCallbacks) {
  const [connected, setConnected] = useState(false);
  const [gamepadName, setGamepadName] = useState<string>('');
  const callbacksRef = useRef<GamepadCallbacks>(callbacks);
  callbacksRef.current = callbacks;

  const prevButtonsRef = useRef<boolean[]>([]);
  const lastMoveTimeRef = useRef<number>(0);

  useEffect(() => {
    const handleConnect = (e: GamepadEvent) => {
      setConnected(true);
      setGamepadName(e.gamepad.id || 'Controller');
    };
    const handleDisconnect = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const anyActive = Array.from(pads).some((p) => p && p.connected);
      setConnected(anyActive);
    };

    window.addEventListener('gamepadconnected', handleConnect);
    window.addEventListener('gamepaddisconnected', handleDisconnect);

    let rafId = 0;

    const poll = (timestamp: number) => {
      if (typeof navigator !== 'undefined' && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const activePad = Array.from(pads).find((p): p is Gamepad => Boolean(p && p.connected));

        if (activePad) {
          if (!connected) {
            setConnected(true);
            setGamepadName(activePad.id || 'Controller');
          }

          const buttons = activePad.buttons.map((b) => b.pressed);
          const prev = prevButtonsRef.current;

          const justPressed = (idx: number) => Boolean(buttons[idx] && !prev[idx]);

          if (justPressed(0)) callbacksRef.current.onConfirm?.();
          if (justPressed(1)) callbacksRef.current.onCancel?.();
          if (justPressed(2)) callbacksRef.current.onButtonX?.();
          if (justPressed(3)) callbacksRef.current.onButtonY?.();
          if (justPressed(4)) callbacksRef.current.onBumpLeft?.();
          if (justPressed(5)) callbacksRef.current.onBumpRight?.();
          if (justPressed(9)) callbacksRef.current.onStart?.();

          // Directional vector from Left Stick or D-Pad (buttons 12,13,14,15)
          let dx = activePad.axes[0] ?? 0;
          let dy = activePad.axes[1] ?? 0;

          if (buttons[12]) dy = -1;
          if (buttons[13]) dy = 1;
          if (buttons[14]) dx = -1;
          if (buttons[15]) dx = 1;

          const mag = Math.hypot(dx, dy);
          if (mag > 0.48 && timestamp - lastMoveTimeRef.current > 210) {
            lastMoveTimeRef.current = timestamp;
            callbacksRef.current.onNavigate?.(dx / mag, dy / mag);
          }

          prevButtonsRef.current = buttons;
        }
      }

      rafId = window.requestAnimationFrame(poll);
    };

    rafId = window.requestAnimationFrame(poll);

    return () => {
      window.removeEventListener('gamepadconnected', handleConnect);
      window.removeEventListener('gamepaddisconnected', handleDisconnect);
      window.cancelAnimationFrame(rafId);
    };
  }, [connected]);

  return { gamepadConnected: connected, gamepadName };
}
