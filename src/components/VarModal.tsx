import { G } from '../constants';
import { Item } from '../types';

interface VarModalProps {
  item: Item;
  onClose: () => void;
  onAdd: (item: Item, variant: string, price: number) => void;
}

export function VarModal({ item, onClose, onAdd }: VarModalProps) {
  const v = [];
  if (item.reg != null) v.push({ l: "Regular", p: item.reg });
  if (item.large != null) v.push({ l: item.mambo != null ? "Jumbo" : "Large", p: item.large });
  if (item.mambo != null) v.push({ l: "Mambo", p: item.mambo });
  if (v.length === 1) { onAdd(item, v[0].l, v[0].p); onClose(); return null; }
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal msm" onClick={e => e.stopPropagation()}>
        <div className="m-hd"><span className="m-title">Select Size</span><div className="m-close" onClick={onClose}>✕</div></div>
        <div className="m-body">
          <div style={{ fontSize: 12, color: G.muted, marginBottom: 9 }}>{item.name}</div>
          <div className="var-grid">
            {v.map(x => (
              <div key={x.l} className="var-btn" onClick={() => { onAdd(item, x.l, x.p); onClose(); }}>
                <div className="var-lbl">{x.l}</div><div className="var-price">₹{x.p}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
