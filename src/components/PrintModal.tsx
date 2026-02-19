import { G } from '../constants';
import { buildReceiptText } from '../utils/helpers';
import { Bill, Organization } from '../types';

interface PrintModalProps {
  bill: Bill;
  org: Organization;
  onClose: () => void;
  btOn: boolean;
  onBTPrint: (txt: string) => void;
}

export function PrintModal({ bill, org, onClose, btOn, onBTPrint }: PrintModalProps) {
  const txt = buildReceiptText(bill, org);
  const qr = (org.qrCodes || [])[0];
  const browserPrint = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    let h = `<style>body{font-family:monospace;font-size:12px;padding:16px;max-width:300px;}img.logo{width:72px;height:72px;border-radius:8px;display:block;margin:0 auto 8px;}.qr-wrap{text-align:right;margin-top:8px;}img.qr{width:72px;}</style>`;
    if (org.logo) h += `<img class="logo" src="${org.logo}"/>`;
    h += `<pre>${txt}</pre>`;
    if (qr) h += `<div class="qr-wrap"><img class="qr" src="${qr.data}"/><div style="font-size:9px;color:#666;">${qr.label || "Pay via UPI"}</div></div>`;
    w.document.write(h); w.document.close(); w.print();
  };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal mlg" onClick={e => e.stopPropagation()}>
        <div className="m-hd">
          <span className="m-title">🖨 Print Preview — Bill #{bill.billNo}</span>
          <div className="m-close" onClick={onClose}>✕</div>
        </div>
        <div className="m-body">
          <div className="rcpt-wrap">
            <div className="rcpt-txt">{txt}</div>
            <div className="rcpt-vis">
              <div style={{ fontSize: 10, color: G.muted, marginBottom: 7, textTransform: "uppercase", letterSpacing: ".5px" }}>Visual Preview</div>
              <div className="rv-card">
                {org.logo && <img src={org.logo} className="rv-logo" alt="logo" />}
                <div style={{ textAlign: "center", fontWeight: "bold", fontSize: 11 }}>{org.name}</div>
                {org.address && <div style={{ textAlign: "center", fontSize: 9, color: "#666" }}>{org.address}</div>}
                <hr style={{ margin: "5px 0" }} />
                <div style={{ fontSize: 9 }}>Order #{bill.billNo} · {bill.date}</div>
                <div style={{ fontSize: 9 }}>Server: {bill.staff}</div>
                <hr style={{ margin: "5px 0" }} />
                {bill.items.slice(0, 4).map((it, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 9 }}>
                    <span>{it.qty} {it.name.slice(0, 14)}</span><span>${(it.qty * it.price).toFixed(2)}</span>
                  </div>
                ))}
                {bill.items.length > 4 && <div style={{ fontSize: 9, color: "#999" }}>+{bill.items.length - 4} more…</div>}
                <hr style={{ margin: "5px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 11 }}>
                  <span>TOTAL</span><span>${bill.total.toFixed(2)}</span>
                </div>
                <div className="rv-foot">
                  <div style={{ fontSize: 8, color: "#888" }}>{org.thankMsg}</div>
                  {qr && <div style={{ textAlign: "center" }}><img src={qr.data} className="rv-qr" alt="QR" /><div style={{ fontSize: 8, color: "#888" }}>{qr.label || "Pay"}</div></div>}
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 9, marginTop: 11 }}>
            <button className="print-btn" style={{ flex: 1 }} onClick={browserPrint}>🖨 Browser Print</button>
            <button className={`print-btn gr`} style={{ flex: 1 }} onClick={() => onBTPrint(txt)} disabled={!btOn}>
              📡 {btOn ? "Bluetooth Print" : "BT Not Connected"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
