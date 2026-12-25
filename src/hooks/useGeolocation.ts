'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UserPosition {
  lng: number;
  lat: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  ts: number;
}

export type GeoStatus = 'idle' | 'asking' | 'on' | 'denied' | 'unsupported' | 'error';

/** Opt-in position watch. The position never leaves the device. */
export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>('idle');
  const [pos, setPos] = useState<UserPosition | null>(null);
  const watchId = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    setStatus('idle');
  }, []);

  const start = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('unsupported');
      return;
    }
    if (watchId.current !== null) return;
    setStatus('asking');
    watchId.current = navigator.geolocation.watchPosition(
      (p) => {
        setStatus('on');
        setPos({
          lng: p.coords.longitude,
          lat: p.coords.latitude,
          accuracy: p.coords.accuracy,
          heading: p.coords.heading,
          speed: p.coords.speed,
          ts: p.timestamp,
        });
      },
      (err) => {
        if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
        setStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'error');
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
    );
  }, []);

  useEffect(
    () => () => {
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
    },
    [],
  );

  return { status, pos, start, stop };
}
