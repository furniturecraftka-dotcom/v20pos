import { useState, useEffect, useRef } from 'react';
import { G, DEFAULT_ORG } from '../constants';
import { storage } from '../utils/storage';
import { buildReceiptText } from '../utils/helpers';
import { PrinterTab } from './PrinterTab';
import { Organization, Menu, Item } from '../types';

interface AdminPanelProps {
  org: Organization;
  setOrg: (org: Organization) => void;
  menu: Menu;
  setMenu: (menu: Menu) => void;
  adminPin: string;
  setAdminPin: (pin: string) => void;
  btOn: boolean;
  setBtOn: (on: boolean) => void;
  onClose: () => void;
}

export function AdminPanel({ org, setOrg, menu, setMenu, adminPin, setAdminPin, btOn, setBtOn, onClose }: AdminPanelProps) {
  const [tab, setTab] = useState("org");
  const [od, setOd] = useState<Organization>({ ...org });
  const [saved, setSaved] = useState(false);
  const [np, setNp] = useState(""); const [cp, setCp] = useState(""); const [pm, setPm] = useState("");
  const [ep, setEp] = useState<{ [key: string]: { reg?: string, large?: string, mambo?: string } }>({});
  const [oos, setOos] = useState<{ [key: string]: boolean }>({});
  const [ni, setNi] = useState({ name: "", cat: Object.keys(menu)[0], reg: "", large: "", mambo: "" });
  const [showAdd, setShowAdd] = useState(false);
  const logoRef = useRef<HTMLInputElement>(null); const qrRef = useRef<HTMLInputElement>(null);
  const [qrLbl, setQrLbl] = useState("");

  const sampleBill = {
    billNo: "7759",
    items: [{ key: "1", id: "B09", qty: 1, name: "Beef Grilled Chops", variant: "Large", price: 130 }],
    subtotal: 130,
    discount: 0,
    tax: 10.73,
    taxEnabled: true,
    total: 140.73,
    paymentMode: "UPI",
    staff: "John",
    date: "02/19/2026",
    time: "21:13:07"
  };

  useEffect(() => {
    const p: any = {}; const o: any = {};
    Object.values(menu).flat().forEach(it => { p[it.id] = { reg: it.reg, large: it.large, mambo: it.mambo }; o[it.id] = it.outOfStock || false; });
    setEp(p); setOos(o);
  }, [menu]);

  const saveOrg = () => { setOrg(od); storage.set("org", JSON.stringify(od)).catch(() => { }); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const resetOrg = () => {
    setOd(DEFAULT_ORG);
    setSaved(false);
  };
  const changePin = () => {
    if (np.length !== 4 || !/^\d+$/.test(np)) { setPm("Must be 4 digits"); return; }
    if (np !== cp) { setPm("PINs don't match"); return; }
    setAdminPin(np); storage.set("adminPin", np).catch(() => { });
    setPm("✓ PIN changed"); setNp(""); setCp("");
  };
  const handleLogo = (e: any) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => setOd(d => ({ ...d, logo: ev.target?.result as string })); r.readAsDataURL(f); };
  const handleQR = (e: any) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = ev => { setOd(d => ({ ...d, qrCodes: [...(d.qrCodes || []), { data: ev.target?.result as string, label: qrLbl || f.name.replace(/\.[^.]+$/, ""), id: Date.now() }] })); setQrLbl(""); }; r.readAsDataURL(f); };
  const removeQR = (id: number) => setOd(d => ({ ...d, qrCodes: (d.qrCodes || []).filter(q => q.id !== id) }));

  const saveMenu = () => {
    const u: Menu = {};
    Object.entries(menu).forEach(([cat, items]) => {
      u[cat] = items.map(it => ({ ...it, reg: ep[it.id]?.reg != null ? Number(ep[it.id].reg) || it.reg : it.reg, large: ep[it.id]?.large != null ? Number(ep[it.id].large) || it.large : it.large, mambo: ep[it.id]?.mambo != null ? Number(ep[it.id].mambo) || it.mambo : it.mambo, outOfStock: oos[it.id] || false }));
    });
    setMenu(u); storage.set("menu", JSON.stringify(u)).catch(() => { }); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };
  const addItem = () => {
    if (!ni.name.trim()) return;
    const id = "X" + Date.now().toString().slice(-5);
    const item: Item = { id, name: ni.name.trim(), reg: Number(ni.reg) || null, large: Number(ni.large) || null, mambo: Number(ni.mambo) || null };
    const u = { ...menu, [ni.cat]: [...menu[ni.cat], item] };
    setMenu(u); storage.set("menu", JSON.stringify(u)).catch(() => { }); setNi({ name: "", cat: Object.keys(menu)[0], reg: "", large: "", mambo: "" }); setShowAdd(false);
  };
  const delItem = (cat: string, id: string) => { const u = { ...menu, [cat]: menu[cat].filter(it => it.id !== id) }; setMenu(u); storage.set("menu", JSON.stringify(u)).catch(() => { }); };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal mlg" style={{ maxHeight: "92vh" }} onClick={e => e.stopPropagation()}>
        <div className="m-hd">
          <span className="m-title">⚙️ Admin Panel</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {saved && <span style={{ fontSize: 11, color: G.green, fontWeight: 600 }}>✓ Saved</span>}
            <div className="m-close" onClick={onClose}>✕</div>
          </div>
        </div>
        <div className="tab-bar">
          {[["org", "🏪 Organisation"], ["menu", "🍽 Menu"], ["receipt", "🧾 Receipt"], ["pin", "🔐 Security"], ["printer", "🖨 Printer"]].map(([k, l]) => (
            <div key={k} className={`tab ${tab === k ? "act" : ""}`} onClick={() => setTab(k)}>{l}</div>
          ))}
        </div>
        <div className="m-body">

          {tab === "org" && (
            <>
              <div className="f-row">
                <div className="fg" style={{ gridColumn: "span 2" }}>
                  <label className="fl">Restaurant Name</label>
                  <input className="fi" value={od.name} onChange={e => setOd(d => ({ ...d, name: e.target.value }))} />
                </div>
              </div>
              <div className="fg"><label className="fl">Address</label><input className="fi" value={od.address} onChange={e => setOd(d => ({ ...d, address: e.target.value }))} /></div>
              <div className="f-row">
                <div className="fg"><label className="fl">Phone</label><input className="fi" value={od.phone} onChange={e => setOd(d => ({ ...d, phone: e.target.value }))} /></div>
                <div className="fg"><label className="fl">UPI ID</label><input className="fi" value={od.upiId} onChange={e => setOd(d => ({ ...d, upiId: e.target.value }))} /></div>
              </div>
              <div className="f-row">
                <div className="fg"><label className="fl">GSTIN</label><input className="fi" value={od.gstNo} onChange={e => setOd(d => ({ ...d, gstNo: e.target.value }))} placeholder="29XXXXX..." /></div>
                <div className="fg"><label className="fl">FSSAI Number</label><input className="fi" value={od.fssaiNo} onChange={e => setOd(d => ({ ...d, fssaiNo: e.target.value }))} /></div>
              </div>
              <div className="f-row">
                <div className="fg"><label className="fl">Bank Name</label><input className="fi" value={od.bankName} onChange={e => setOd(d => ({ ...d, bankName: e.target.value }))} /></div>
                <div className="fg"><label className="fl">Account Number</label><input className="fi" value={od.accountNo} onChange={e => setOd(d => ({ ...d, accountNo: e.target.value }))} /></div>
              </div>
              <div className="f-row">
                <div className="fg"><label className="fl">IFSC Code</label><input className="fi" value={od.ifsc} onChange={e => setOd(d => ({ ...d, ifsc: e.target.value }))} /></div>
                <div className="fg"><label className="fl">Tax Rate (%)</label><input className="fi" type="number" step="0.01" value={od.taxRate} onChange={e => setOd(d => ({ ...d, taxRate: parseFloat(e.target.value) || 0 }))} /></div>
              </div>
              <div className="fg"><label className="fl">Thank You Message</label><input className="fi" value={od.thankMsg} onChange={e => setOd(d => ({ ...d, thankMsg: e.target.value }))} /></div>
              <div className="fg"><label className="fl">Feedback URL</label><input className="fi" value={od.feedbackUrl} onChange={e => setOd(d => ({ ...d, feedbackUrl: e.target.value }))} placeholder="e.g. www.hbskbb.com/feedback" /></div>

              <div style={{ marginBottom: 14 }}>
                <label className="fl">Restaurant Logo</label>
                <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                  {od.logo ? <img src={od.logo} className="logo-prev" alt="logo" /> : <div className="logo-prev" style={{ display: "flex", alignItems: "center", justifyContent: "center", color: G.muted, fontSize: 22 }}>🔥</div>}
                  <div>
                    <input type="file" accept="image/*" ref={logoRef} onChange={handleLogo} style={{ display: "none" }} />
                    <button className="fb fb-s" onClick={() => logoRef.current?.click()}>Upload Logo</button>
                    {od.logo && <button className="fb fb-s" style={{ marginLeft: 7 }} onClick={() => setOd(d => ({ ...d, logo: "" }))}>Remove</button>}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label className="fl">QR Codes (UPI / Bank Payment)</label>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 7 }}>
                  <input className="fi" placeholder="Label e.g. PhonePe, GPay, ICICI" value={qrLbl} onChange={e => setQrLbl(e.target.value)} style={{ flex: 1, padding: "7px 10px" }} />
                  <input type="file" accept="image/*" ref={qrRef} onChange={handleQR} style={{ display: "none" }} />
                  <button className="fb fb-p" onClick={() => qrRef.current?.click()}>+ Add QR</button>
                </div>
                {(od.qrCodes || []).length === 0 && <div style={{ color: G.muted, fontSize: 11, textAlign: "center", padding: "14px", border: `1px dashed ${G.border}`, borderRadius: 8 }}>No QR codes yet — upload QR images from your UPI apps</div>}
                <div className="qr-grid">
                  {(od.qrCodes || []).map(qr => (
                    <div key={qr.id} className="qr-card">
                      <img src={qr.data} className="qr-img" alt={qr.label} />
                      <div className="qr-lbl">{qr.label || "QR"}</div>
                      <button className="qr-del" onClick={() => removeQR(qr.id)}>✕</button>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button className="fb fb-p" onClick={saveOrg} style={{ flex: 1, padding: 11, fontSize: 13 }}>💾 Save</button>
                <button className="fb fb-s" onClick={resetOrg} style={{ flex: 1, padding: 11, fontSize: 13 }}>🔄 Reset to Default</button>
              </div>
            </>
          )}

          {tab === "menu" && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 11, color: G.muted }}>Edit prices · toggle stock · add/remove items</div>
                <div style={{ display: "flex", gap: 7 }}>
                  <button className="fb fb-s" onClick={() => setShowAdd(f => !f)}>+ Add Item</button>
                  <button className="fb fb-g" onClick={saveMenu}>💾 Save</button>
                </div>
              </div>
              {showAdd && (
                <div className="add-form">
                  <div style={{ fontSize: 11, color: G.amber, fontWeight: 700, marginBottom: 9, textTransform: "uppercase", letterSpacing: ".5px" }}>New Item</div>
                  <div className="f-row">
                    <div className="fg"><label className="fl">Name</label><input className="fi" value={ni.name} onChange={e => setNi(d => ({ ...d, name: e.target.value }))} placeholder="Item name" /></div>
                    <div className="fg"><label className="fl">Category</label><select className="fi" value={ni.cat} onChange={e => setNi(d => ({ ...d, cat: e.target.value }))}>{Object.keys(menu).map(c => <option key={c} value={c}>{c}</option>)}</select></div>
                  </div>
                  <div className="f-row">
                    <div className="fg"><label className="fl">Regular ₹</label><input className="fi" type="number" value={ni.reg} onChange={e => setNi(d => ({ ...d, reg: e.target.value }))} placeholder="0" /></div>
                    <div className="fg"><label className="fl">Large ₹</label><input className="fi" type="number" value={ni.large} onChange={e => setNi(d => ({ ...d, large: e.target.value }))} placeholder="0" /></div>
                  </div>
                  <div style={{ display: "flex", gap: 7 }}><button className="fb fb-p" onClick={addItem}>✓ Add</button><button className="fb fb-s" onClick={() => setShowAdd(false)}>Cancel</button></div>
                </div>
              )}
              {Object.entries(menu).map(([cat, items]) => (
                <div key={cat} style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: G.amber, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 5, padding: "3px 0", borderBottom: `1px solid ${G.border}` }}>{cat}</div>
                  {items.map(it => (
                    <div key={it.id} className="me-row">
                      <div className="me-n" style={{ textDecoration: oos[it.id] ? "line-through" : "none", color: oos[it.id] ? G.muted : G.text }}>{it.name}</div>
                      {it.reg != null && <><span style={{ fontSize: 9, color: G.muted }}>Reg</span><input className="me-in" type="number" value={ep[it.id]?.reg ?? it.reg ?? ""} onChange={e => setEp(p => ({ ...p, [it.id]: { ...p[it.id], reg: e.target.value } }))} /></>}
                      {it.large != null && <><span style={{ fontSize: 9, color: G.muted }}>Lg</span><input className="me-in" type="number" value={ep[it.id]?.large ?? it.large ?? ""} onChange={e => setEp(p => ({ ...p, [it.id]: { ...p[it.id], large: e.target.value } }))} /></>}
                      <button className={`oos-btn ${oos[it.id] ? "on" : ""}`} onClick={() => setOos(o => ({ ...o, [it.id]: !o[it.id] }))}>
                        {oos[it.id] ? "OUT" : "IN"}
                      </button>
                      <div className="ci-del" onClick={() => delItem(cat, it.id)}>🗑</div>
                    </div>
                  ))}
                </div>
              ))}
            </>
          )}

          {tab === "receipt" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="fg">
                <label className="fl">Receipt Template</label>
                <textarea className="fi" rows={12} value={od.receiptTemplate} onChange={e => setOd(d => ({ ...d, receiptTemplate: e.target.value }))} style={{ fontFamily: 'monospace', fontSize: 11 }} />
              </div>
              <div className="fg">
                <label className="fl">Item Line Template</label>
                <input className="fi" value={od.itemLineTemplate} onChange={e => setOd(d => ({ ...d, itemLineTemplate: e.target.value }))} style={{ fontFamily: 'monospace' }} />
              </div>
              <div style={{ background: G.bg, borderRadius: 8, padding: 12, border: `1px solid ${G.border}` }}>
                <div style={{ fontSize: 11, color: G.amber, fontWeight: 700, marginBottom: 5 }}>Preview (sample order)</div>
                <pre style={{ fontFamily: 'monospace', fontSize: 10, color: G.text, background: G.card, padding: 10, borderRadius: 6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {(() => {
                    try {
                      return buildReceiptText(sampleBill, od);
                    } catch (e: any) {
                      console.error("Preview error:", e);
                      return "Error generating preview: " + e.message;
                    }
                  })()}
                </pre>
              </div>
              <div style={{ fontSize: 10, color: G.muted, lineHeight: 1.6 }}>
                <strong>Placeholders:</strong> <br />
                Header: {'{{name}}'}, {'{{address}}'}, {'{{phone}}'}, {'{{orderNumber}}'}, {'{{server}}'}, {'{{date}}'}, {'{{items}}'}, {'{{subtotal}}'}, {'{{discount}}'}, {'{{tax}}'}, {'{{taxRate}}'}, {'{{paymentType}}'}, {'{{total}}'}, {'{{thankMsg}}'}, {'{{feedbackUrl}}'}<br />
                Item line: {'{{quantity}}'}, {'{{name}}'}, {'{{variant}}'}, {'{{price}}'}, {'{{itemTotal}}'}<br />
                Use {'{{#if discount}}'} ... {'{{/if}}'} to conditionally show discount line.
              </div>
            </div>
          )}

          {tab === "pin" && (
            <div style={{ maxWidth: 310 }}>
              <div style={{ fontSize: 12, color: G.muted, marginBottom: 18 }}>Change the Admin PIN used to access this panel.</div>
              <div className="fg"><label className="fl">New 4-digit PIN</label><input className="fi" type="number" value={np} onChange={e => setNp(e.target.value.slice(0, 4))} placeholder="e.g. 5678" /></div>
              <div className="fg"><label className="fl">Confirm PIN</label><input className="fi" type="number" value={cp} onChange={e => setCp(e.target.value.slice(0, 4))} placeholder="Repeat PIN" /></div>
              <button className="fb fb-p" onClick={changePin} style={{ width: "100%", padding: 11, fontSize: 13 }}>🔐 Change PIN</button>
              {pm && <div style={{ marginTop: 9, fontSize: 12, color: pm.includes("✓") ? G.green : G.red }}>{pm}</div>}
              <div style={{ marginTop: 22, padding: 13, background: G.bg, borderRadius: 9, border: `1px solid ${G.border}` }}>
                <div style={{ fontSize: 10, color: G.muted, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 5 }}>Current PIN</div>
                <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 30, fontWeight: 700, color: G.amber, letterSpacing: 10 }}>{adminPin}</div>
              </div>
            </div>
          )}

          {tab === "printer" && <PrinterTab btOn={btOn} setBtOn={setBtOn} onOpenScan={() => { onClose(); setTimeout(() => (window as any)._openBTScan && (window as any)._openBTScan(), 100); }} />}
        </div>
      </div>
    </div>
  );
}
