import React, { useEffect, useState } from 'react';
import { WifiOff, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { useFleet } from '../../contexts/FleetContext';

export default function NetworkBanner() {
  const { storageError, dismissStorageError } = useFleet();
  const [online, setOnline] = useState(navigator.onLine);
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    let timer;
    const handleOnline = () => { setOnline(true); setRestored(true); clearTimeout(timer); timer = setTimeout(() => setRestored(false), 4000); };
    const handleOffline = () => { setOnline(false); setRestored(false); clearTimeout(timer); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => { clearTimeout(timer); window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, []);
  const showNetwork = !online || restored;
  if (!showNetwork && !storageError) return null;
  return (
    <>
      {showNetwork && (
        <div className={'network-toast' + (online ? ' restored' : '')} role="status">
          {online ? <CheckCircle2 size={18} /> : <WifiOff size={18} />}
          <span>{online ? 'Internet connection restored.' : 'You are offline. Map imagery may be unavailable.'}</span>
          {online && <button aria-label="Dismiss connection notice" onClick={() => setRestored(false)}><X size={16} /></button>}
        </div>
      )}
      {storageError && (
        <div className="network-toast" role="alert">
          <AlertTriangle size={18} />
          <span>{storageError}</span>
          <button aria-label="Dismiss storage warning" onClick={dismissStorageError}><X size={16} /></button>
        </div>
      )}
    </>
  );
}
