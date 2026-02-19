import { useState, useMemo } from 'react';
import { G } from '../constants';
import { fmtINR } from '../utils/helpers';
import { Bill, Organization } from '../types';

interface HistoryModalProps {
  sales: Bill[];
  org: Organization;
  onClose: () => void;
  btOn: boolean;
  onBTPrint: (txt: string) => void;
}

export function HistoryModal({ sales, org, onClose, btOn, onBTPrint }: HistoryModalProps) {
  const [sel, setSel] = useState<Bill | null>(null);
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => [...sales].reverse().filter(b => String(b.billNo).includes(search) || b.paymentMode.toLowerCase().includes(search.toLowerCase())), [sales, search]);
  const grandTotal = sales.reduce((s, b) => s + b.total, 0);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal mlg" onClick={e => e.stopPropagation()}>
        <div className="m-hd">
          <span className="m-title">📋 Order History ({sales.length})</span>
          <div className="m-close" onClick={onClose}>✕</div>
        </div>
        <div style={{ padding: "8px 18px", borderBottom: `1px solid ${G.border}`, display: "flex", gap: 9, alignItems: "center", flexShrink: 0 }}>
          <input className="fi" placeholder="Search bill # or payment…" value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, padding: "6px 10px" }} />
          <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 14, fontWeight: 700, color: G.amberL, whiteSpace: "nowrap" }}>Total: {fmtINR(grandTotal)}</div>
        </div>
        <div className="m-body" style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {filtered.length === 0 && <div style={{ color: G.muted, textAlign: "center", padding: "20px", fontSize: 13 }}>No orders yet</div>}
            {filtered.map(b => (
              <div key={b.billNo} className="oh-item" onClick={() => setSel(b)} style={{ borderColor: sel?.billNo === b.billNo ? G.amber : G.border }}>
                <div className="oh-r"><span className="oh-bn">#{b.billNo}</span><span className="oh-tot">₹{b.total}</span></div>
                <div className="oh-info">{b.date} {b.time} · {b.staff} · {b.paymentMode}</div>
                <div className="oh-items">{b.items.map(i => i.name).join(", ").slice(0, 55)}{b.items.length > 3 ? "…" : ""}</div>
              </div>
            ))}
          </div>
          {sel && (
            <div style={{ width: 215, flexShrink: 0 }}>
              <div style={{ fontFamily: "'Rajdhani'", fontSize: 14, fontWeight: 700, color: G.white, marginBottom: 8 }}>Bill #{sel.billNo}</div>
              <div style={{ fontSize: 10, color: G.muted, marginBottom: 7 }}>{sel.date} · {sel.time}<br />{sel.staff} · {sel.paymentMode}</div>
              {sel.items.map((it, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, padding: "3px 0", borderBottom: `1px solid ${G.border}` }}>
                  <span style={{ color: G.text }}>{it.name} x{it.qty}</span>
                  <span style={{ color: G.amberL, fontWeight: 700 }}>₹{(it.qty * it.price) || 0}</span>
                </div>
              ))}
              <div style={{ marginTop: 7, display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, fontFamily: "'Rajdhani'" }}>
                <span style={{ color: G.text }}>TOTAL</span><span style={{ color: G.amberL }}>₹{sel.total}</span>
              </div>
              <button className="print-btn" style={{ marginTop: 9, fontSize: 11, padding: "7px" }} onClick={() => setSel(null)}>Close</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
