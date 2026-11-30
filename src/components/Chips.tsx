import {useEffect, useState} from 'react';
import {nanoAvailability, warmUpDeviceModel, type InferenceWhere, type NanoAvailability} from '../lib/ai';
import {Icon} from './Icon';

/** Says where an AI answer ran. Every AI output in the app carries one. */
export function WhereChip({where, verb = ''}: {where: InferenceWhere; verb?: string}) {
  const onDevice = where === 'on_device';
  const label = `${verb ? verb + ' ' : ''}${onDevice ? 'on-device · Gemini Nano' : 'in the cloud · Gemini'}`;
  return (
    <span className="answer__meta">
      <Icon name={onDevice ? 'chip' : 'cloud'} size={14} />
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

export function VerifiedChip({verified}: {verified: boolean}) {
  return verified ? (
    <span className="chip chip--verified">
      <Icon name="seal" size={14} />
      Verified
    </span>
  ) : (
    <span className="chip chip--unreviewed">AI-generated · not reviewed</span>
  );
}

const nanoCopy: Record<NanoAvailability, string> = {
  available: 'Tutor on-device',
  downloadable: 'On-device tutor not loaded yet',
  downloading: 'Downloading Gemini Nano…',
  unavailable: 'Tutor in the cloud',
  unsupported: 'Tutor in the cloud',
};

/** Header status for the on-device model, refreshed while it downloads. */
export function NanoChip() {
  const [status, setStatus] = useState<NanoAvailability | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    let timer: number | undefined;
    const check = async () => {
      const next = await nanoAvailability();
      if (!alive) return;
      setStatus(next);
      if (next === 'available') setProgress(null);
      if (next === 'downloading' || next === 'downloadable') timer = window.setTimeout(check, 3000);
    };
    void check();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [status]);

  if (!status) return null;
  if (status === 'downloadable') {
    return (
      <button
        type="button"
        className="chip chip--cloud chip--action"
        title="Click to load Gemini Nano for offline on-device study"
        onClick={() => {
          setStatus('downloading');
          warmUpDeviceModel((fraction) => setProgress(fraction));
        }}
      >
        <Icon name="chip" size={16} />
        Load on-device tutor
      </button>
    );
  }
  const onDevice = status === 'available';
  const label =
    status === 'downloading' && progress !== null
      ? `Downloading Gemini Nano (${Math.round(progress * 100)}%)…`
      : nanoCopy[status];
  return (
    <span className={`chip ${onDevice ? 'chip--device' : 'chip--cloud'}`} title="Where the study tutor runs">
      <Icon name={onDevice ? 'chip' : 'cloud'} size={16} />
      {label}
    </span>
  );
}

/** Online/offline indicator. */
export function NetworkChip() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  if (online) return null;
  return (
    <span className="chip chip--quiet">
      <Icon name="wifiOff" size={16} />
      Offline · studying on-device
    </span>
  );
}
