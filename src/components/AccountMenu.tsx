import {useEffect, useId, useRef, useState} from 'react';
import {clearAuthError, signInWithGoogle, signOutUser, useAuth} from '../lib/auth';
import {GoogleMark, Icon} from './Icon';

/**
 * Topbar Google Auth control. Uses a native Popover API button group
 * (`popover="auto"`) with CSS Anchor Positioning when supported.
 */
export function AccountMenu() {
  const {user, loading, busy, error, syncStatus, syncError} = useAuth();
  const popoverId = useId();
  const popRef = useRef<HTMLDivElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [user?.photoURL]);

  if (loading) return null;

  if (!user) {
    return (
      <div className="account-wrap">
        <button
          type="button"
          className="btn btn--secondary account-signin"
          disabled={busy}
          onClick={() => void signInWithGoogle()}
        >
          <GoogleMark size={16} />
          <span>{busy ? 'Signing in…' : 'Sign in'}</span>
        </button>
        {error && (
          <div className="account-error" role="alert">
            <span>{error}</span>
            <button type="button" className="account-error__close" aria-label="Dismiss sign-in error" onClick={clearAuthError}>
              <Icon name="x" size={14} />
            </button>
          </div>
        )}
      </div>
    );
  }

  const firstName = (user.displayName || user.email || 'Learner').split(/\s+|@/)[0];
  const initial = firstName.charAt(0).toUpperCase() || 'C';
  const syncLabel =
    syncStatus === 'synced'
      ? 'Synced with Firestore'
      : syncStatus === 'syncing'
        ? 'Syncing with Firestore…'
        : syncError || 'Local only — Firestore error';

  const closePopover = () => {
    const el = popRef.current;
    if (!el) return;
    try {
      if (el.matches(':popover-open')) el.hidePopover();
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="account-wrap">
      <button
        type="button"
        className="account-trigger"
        popoverTarget={popoverId}
        title={`${user.displayName || user.email || 'Account'} · ${syncLabel}`}
      >
        {user.photoURL && !imgFailed ? (
          <img
            src={user.photoURL}
            alt=""
            width={24}
            height={24}
            referrerPolicy="no-referrer"
            className="account-avatar"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="account-avatar account-avatar--fallback" aria-hidden="true">
            {initial}
          </span>
        )}
        <span className="account-trigger__name">{firstName}</span>
        {syncStatus === 'synced' ? (
          <span className="account-sync account-sync--ok" aria-label="Synced with Firestore">
            <Icon name="cloudCheck" size={15} />
          </span>
        ) : syncStatus === 'syncing' ? (
          <span className="account-sync account-sync--busy" aria-label="Syncing" />
        ) : (
          <span className="account-sync account-sync--warn" aria-label="Sync warning">
            !
          </span>
        )}
      </button>

      <div ref={popRef} id={popoverId} popover="auto" className="account-popover">
        <div className="account-popover__head">
          <strong className="account-popover__name">{user.displayName || 'Google Account'}</strong>
          {user.email && <span className="mono caption account-popover__email">{user.email}</span>}
          <span className={`mono caption account-popover__status account-popover__status--${syncStatus}`}>
            {syncLabel}
          </span>
        </div>

        <div className="account-popover__actions">
          <a href="#/welcome" className="account-popover__item" onClick={closePopover}>
            <Icon name="cube" size={16} />
            3D Landing page
          </a>
          <button
            type="button"
            className="account-popover__item account-popover__item--danger"
            disabled={busy}
            onClick={() => {
              closePopover();
              void signOutUser().then(() => {
                location.hash = '/';
              });
            }}
          >
            <Icon name="logOut" size={16} />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
