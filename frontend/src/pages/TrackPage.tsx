
import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { validateSession, postPoints } from '../lib/api';
import agoraClient from '../lib/agoraClient';
import { MapView } from '../components/MapView/MapProvider';
import SessionBanner from '../components/SessionBanner';
import ShareButton from '../components/ShareButton';

export default function TrackPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<[number, number][]>([]);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<'live' | 'paused' | 'ended' | 'error'>('live');
  const lastAnnounceTime = useRef(0);
  const pointBuffer = useRef<any[]>([]);
  const lastMessageAtRef = useRef<number | null>(null);

  useEffect(() => {
    if (!token) {
      navigate('/ended');
      return;
    }

    const pointUploadInterval = setInterval(() => {
      if (session && token && pointBuffer.current.length > 0) {
        const batch = pointBuffer.current.splice(0, pointBuffer.current.length);
        postPoints(session.sessionId, token, batch).catch(() => {
          // swallow for now; retries will occur on next flush
        });
      }
    }, 10000);

    const pausedCheckInterval = setInterval(() => {
      const now = Date.now();
      if (lastMessageAtRef.current && now - lastMessageAtRef.current > 90000) {
        setStatus('paused');
      } else if (lastMessageAtRef.current && now - lastMessageAtRef.current <= 90000) {
        setStatus('live');
      }
    }, 5000);

    validateSession(token)
      .then(sessionData => {
        if (sessionData) {
          setSession(sessionData);
          setCurrentLocation({ lat: 12.9, lng: 77.5 });
          agoraClient.join(import.meta.env.VITE_AGORA_APP_ID || '', sessionData.sessionId, (message) => {
            // push into buffer; use N-point flush as well
            pointBuffer.current.push(message);
            if (pointBuffer.current.length >= 10 && session && token) {
              const batch = pointBuffer.current.splice(0, pointBuffer.current.length);
              postPoints(session.sessionId, token, batch).catch(() => {});
            }

            setPoints(prevPoints => [...prevPoints, [message.lat, message.lng]]);
            setCurrentLocation({ lat: message.lat, lng: message.lng });
            lastMessageAtRef.current = Date.now();
            setStatus('live');

            const now = Date.now();
            if (now - lastAnnounceTime.current > 60000) {
              const announcer = document.getElementById('statusAnnouncer');
              if (announcer) {
                announcer.innerText = `Location updated to latitude ${message.lat.toFixed(3)}, longitude ${message.lng.toFixed(3)}`;
                lastAnnounceTime.current = now;
              }
            }
          });
        } else {
          navigate('/ended');
        }
      })
      .catch(() => {
        setStatus('error');
        navigate('/ended');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      clearInterval(pointUploadInterval);
      clearInterval(pausedCheckInterval);
      agoraClient.leave();
      // flush any remaining points on unmount
      if (session && token && pointBuffer.current.length > 0) {
        const batch = pointBuffer.current.splice(0, pointBuffer.current.length);
        postPoints(session.sessionId, token, batch).catch(() => {});
      }
    };
  }, [token, navigate, session?.sessionId]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return null; // Should have been redirected
  }

  return (
    <main role="main" aria-label="Live location map">
      <SessionBanner expiresAt={session.expiresAt} status={status} />
      {currentLocation && <MapView lat={currentLocation.lat} lng={currentLocation.lng} points={points} />}
      <ShareButton />
      <div aria-live="polite" id="statusAnnouncer" />
    </main>
  );
}
