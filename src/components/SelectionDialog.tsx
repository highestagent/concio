import {useEffect, useRef, type CSSProperties} from 'react';
import type {HighlightRect} from '../data/types';
import {warmUpDeviceModel} from '../lib/ai';
import {Icon} from './Icon';

export interface PendingSelection {
  page: number;
  quote: string;
  context: string;
  rects: HighlightRect[];
}

interface Props {
  selection: PendingSelection | null;
  anchorPos: {x: number; y: number} | null;
  onGrill: (selection: PendingSelection) => void;
  onBuildFigure: (selection: PendingSelection) => void;
  onDismiss: () => void;
}

/**
 * Floating context dialog tethered to the current PDF text selection.
 * Uses native Popover API + CSS Anchor Positioning when supported, with
 * clamped viewport coordinates as a fallback.
 */
export function SelectionDialog({selection, anchorPos, onGrill, onBuildFigure, onDismiss}: Props) {
  const popRef = useRef<HTMLDivElement>(null);
  const open = Boolean(selection && anchorPos);

  useEffect(() => {
    const el = popRef.current;
    if (!el) return;
    const supportsPopover = typeof el.showPopover === 'function';
    if (open) {
      if (supportsPopover) {
        try {
          if (!el.matches(':popover-open')) el.showPopover();
        } catch {
          el.setAttribute('data-open', 'true');
        }
      } else {
        el.setAttribute('data-open', 'true');
      }
    } else {
      if (supportsPopover) {
        try {
          if (el.matches(':popover-open')) el.hidePopover();
        } catch {
          el.removeAttribute('data-open');
        }
      } else {
        el.removeAttribute('data-open');
      }
    }
  }, [open]);

  useEffect(() => {
    const el = popRef.current;
    if (!el) return;
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState === 'closed') onDismiss();
    };
    el.addEventListener('toggle', onToggle);
    return () => el.removeEventListener('toggle', onToggle);
  }, [onDismiss]);

  const clampedX = anchorPos ? Math.min(Math.max(anchorPos.x, 160), window.innerWidth - 160) : 0;
  const clampedY = anchorPos ? Math.max(anchorPos.y, 64) : 0;

  return (
    <>
      {anchorPos && (
        <span
          className="sel-anchor"
          style={{left: `${anchorPos.x}px`, top: `${anchorPos.y}px`}}
          aria-hidden="true"
        />
      )}
      <div
        ref={popRef}
        popover="auto"
        role="dialog"
        aria-label="Highlight actions"
        className="sel-popover"
        style={{'--sel-x': `${clampedX}px`, '--sel-y': `${clampedY}px`} as CSSProperties}
      >
        {selection && (
          <div className="sel-popover__row">
            <button
              type="button"
              className="sel-btn sel-btn--grill"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                // Synchronous inside click gesture so Chrome allows Gemini Nano download.
                warmUpDeviceModel();
                onGrill(selection);
              }}
            >
              <Icon name="spark" size={16} />
              Grill with AI
            </button>
            <button
              type="button"
              className="sel-btn sel-btn--figure"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onBuildFigure(selection)}
            >
              <Icon name="cube" size={16} />
              Build 3D figure
            </button>
          </div>
        )}
      </div>
    </>
  );
}
