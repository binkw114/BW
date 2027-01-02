import React, { useEffect, useState } from 'react';
import { WifiOff, CheckCircle2, AlertTriangle, CloudUpload, X } from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';
import { getOfflineQueue, flushOfflineQueue } from '../../services/buswinkApi';

export default function NetworkBanner() {
  const { storageError, dismissStorageError } = useFleet();
  const [online, setOnline] = useState(navigator.onLine);
  const [restored, setRestored] = useState(false);
  const [queuedCount, setQueuedCount] = useState(() => getOfflineQueue().length);

  useEffect(() => {
    let timer;
    const handleOnline = async () => {
      setOnline(true);
      setRestored(true);
      await flushOfflineQueue();
      clearTimeout(timer);
      timer = setTimeout(() => setRestored(false), 4000);
    };
    const handleOffline = () => {
      setOnline(false);
      setRestored(false);
      clearTimeout(timer);
    };
    const handleQueueChange = (e) => {
      setQueuedCount(e?.detail?.count ?? getOfflineQueue().length);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('buswink-queue-change', handleQueueChange);
    if (navigator.onLine && getOfflineQueue().length > 0) {
      flushOfflineQueue();
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('buswink-queue-change', handleQueueChange);
    };
  }, []);

  const showNetwork = !online || restored;
  if (!showNetwork && !storageError && queuedCount === 0) return null;
  return (
    <>
      {showNetwork && (
        <div className={'network-toast' + (online ? ' restored' : '')} role="status">
          {online ? <CheckCircle2 size={18} /> : <WifiOff size={18} />}
          <span>
            {online
              ? 'Internet connection restored.'
              : 'You are offline. Boarding updates are queued locally.'}
          </span>
          {online && (
            <button aria-label="Dismiss connection notice" onClick={() => setRestored(false)}>
              <X size={16} />
            </button>
          )}
        </div>
      )}
      {queuedCount > 0 && (
        <div className="network-toast" role="status">
          <CloudUpload size={18} />
          <span>
            {queuedCount} {queuedCount === 1 ? 'update' : 'updates'} queued offline — auto-syncing when online.
          </span>
        </div>
      )}
      {storageError && (
        <div className="network-toast" role="alert">
          <AlertTriangle size={18} />
          <span>{storageError}</span>
          <button aria-label="Dismiss storage warning" onClick={dismissStorageError}>
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}
