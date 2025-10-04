import React, { useState, useEffect } from 'react';

interface SessionBannerProps {
  expiresAt: number;
  status?: 'live' | 'paused' | 'ended' | 'error';
  accuracyMeters?: number;
}

export default function SessionBanner({ expiresAt, status = 'live', accuracyMeters }: SessionBannerProps) {
  const [timeLeft, setTimeLeft] = useState(expiresAt - Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(expiresAt - Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, background: 'white', padding: '10px' }}>
      <div id="session-status">Status: {status.charAt(0).toUpperCase() + status.slice(1)}</div>
      <div id="session-expiry">Expires in: {formatTime(timeLeft)}</div>
      {typeof accuracyMeters === 'number' && (
        <div>Accuracy: {Math.round(accuracyMeters)} m</div>
      )}
    </div>
  );
}
