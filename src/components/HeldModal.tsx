import { G } from '../constants';
import { Bill } from '../types';

interface HeldModalProps {
  held: Partial<Bill>[];
  onResume: (h: Partial<Bill>) => void;
  onClose: () => void;
}

export function HeldModal({ held, onResume, onClose }: HeldModalProps) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal msm" onClick={e => e.stopPropagation()}>
        <div className="m-hd"><span className="m-title">⏸ Held Bills</span><div className="m-close" onClick={onClose}>✕</div></div>
        <div className="m-body">
          {held.length === 0 ? <div style={{ color: G.muted, textAlign: "center", padding: "18px", fontSize: 13 }}>No held bills</div> : held.map(h => (
            <div key={h.billNo} className="held-item" onClick={() => { onResume(h); onClose(); }}>
              <div>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 13, fontWeight: 700, color: G.amber }}>#{h.billNo}</div>
                <div style={{ fontSize: 10, color: G.muted }}>{h.items?.length} items · {h.time}</div>
              </div>
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 17, fontWeight: 700, color: G.amberL }}>₹{h.total}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
