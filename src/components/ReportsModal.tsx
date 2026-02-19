import { G } from '../constants';
import { fmtINR } from '../utils/helpers';
import { Bill } from '../types';

interface ReportsModalProps {
  sales: Bill[];
  onClose: () => void;
}

export function ReportsModal({ sales, onClose }: ReportsModalProps) {
  const total = sales.reduce((s, b) => s + b.total, 0);
  const cash = sales.filter(b => b.paymentMode === "Cash").reduce((s, b) => s + b.total, 0);
  const upi = sales.filter(b => b.paymentMode === "UPI").reduce((s, b) => s + b.total, 0);
  const pending = sales.filter(b => b.paymentMode === "Pending").reduce((s, b) => s + b.total, 0);
  const avg = sales.length ? Math.round(total / sales.length) : 0;
  const ic: { [key: string]: number } = {};
  sales.forEach(b => b.items.forEach(it => { ic[it.name] = (ic[it.name] || 0) + it.qty; }));
  const top = Object.entries(ic).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal mmd" onClick={e => e.stopPropagation()}>
        <div className="m-hd"><span className="m-title">📊 Today's Report</span><div className="m-close" onClick={onClose}>✕</div></div>
        <div className="m-body">
          <div className="rep-grid">
            <div className="rep-card"><div className="rep-lbl">Total Sales</div><div className="rep-val">{fmtINR(total)}</div></div>
            <div className="rep-card"><div className="rep-lbl">Bills</div><div className="rep-val">{sales.length}</div></div>
            <div className="rep-card"><div className="rep-lbl">Avg Bill</div><div className="rep-val">{fmtINR(avg)}</div></div>
            <div className="rep-card"><div className="rep-lbl">Pending</div><div className="rep-val" style={{ color: G.red }}>{fmtINR(pending)}</div></div>
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            <div style={{ flex: 1, background: G.card, borderRadius: 8, padding: 9, borderLeft: `3px solid ${G.green}` }}>
              <div className="rep-lbl">Cash</div><div style={{ fontFamily: "'Rajdhani'", fontSize: 18, fontWeight: 700, color: G.green }}>{fmtINR(cash)}</div>
            </div>
            <div style={{ flex: 1, background: G.card, borderRadius: 8, padding: 9, borderLeft: `3px solid ${G.blue}` }}>
              <div className="rep-lbl">UPI</div><div style={{ fontFamily: "'Rajdhani'", fontSize: 18, fontWeight: 700, color: G.blue }}>{fmtINR(upi)}</div>
            </div>
          </div>
          {top.length > 0 && <>
            <div style={{ fontSize: 10, color: G.muted, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 7 }}>Top Selling Items</div>
            {top.map(([n, q]) => (
              <div key={n} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0", borderBottom: `1px solid ${G.border}`, fontSize: 12 }}>
                <span style={{ color: G.text }}>{n}</span>
                <span style={{ color: G.amber, fontWeight: 700, fontFamily: "'Barlow Condensed'" }}>{q} sold</span>
              </div>
            ))}
          </>}
        </div>
      </div>
    </div>
  );
}
