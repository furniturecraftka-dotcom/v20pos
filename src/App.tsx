import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { G, DEFAULT_PIN, DEFAULT_ORG, BASE_MENU, STAFF_LIST, CMD } from './constants';
import { storage } from './utils/storage';
import { strBytes, concatBytes, pad2, genBillNo } from './utils/helpers';
import { btPrinter } from './utils/printer';
import { useClock } from './hooks/useClock';
import { LoginScreen } from './components/LoginScreen';
import { BTScanModal } from './components/BTScanModal';
import { PrintModal } from './components/PrintModal';
import { HistoryModal } from './components/HistoryModal';
import { ReportsModal } from './components/ReportsModal';
import { HeldModal } from './components/HeldModal';
import { VarModal } from './components/VarModal';
import { AdminPanel } from './components/AdminPanel';
import { Bill, CartItem, Item, Menu, Organization } from './types';

export default function App() {
  const [screen, setScreen] = useState("login");
  const [role, setRole] = useState<string | null>(null);
  const [adminPin, setAdminPin] = useState(DEFAULT_PIN);
  const [org, setOrg] = useState<Organization>(DEFAULT_ORG);
  const [menu, setMenu] = useState<Menu>(BASE_MENU);
  const [activeCat, setActiveCat] = useState(Object.keys(BASE_MENU)[0]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [taxEnabled, setTaxEnabled] = useState(true);
  const [disc, setDisc] = useState("");
  const [discT, setDiscT] = useState("%");
  const [payMode, setPayMode] = useState("Cash");
  const [staff, setStaff] = useState(STAFF_LIST[0]);
  const [billNo, setBillNo] = useState(() => genBillNo());
  const [held, setHeld] = useState<Partial<Bill>[]>([]);
  const [sales, setSales] = useState<Bill[]>([]);
  const [btOn, setBtOn] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);
  const [btScanM, setBtScanM] = useState(false);
  const [toast, setToast] = useState<{ msg: string, type: string } | null>(null);
  const [tk, setTk] = useState(0);
  const now = useClock();
  const cartRef = useRef<HTMLDivElement>(null);

  const [varM, setVarM] = useState<Item | null>(null);
  const [printM, setPrintM] = useState<Bill | null>(null);
  const [histM, setHistM] = useState(false);
  const [heldM, setHeldM] = useState(false);
  const [repM, setRepM] = useState(false);
  const [adminM, setAdminM] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const p = await storage.get("adminPin"); if (p?.value) setAdminPin(p.value);
        const o = await storage.get("org"); if (o?.value) setOrg(JSON.parse(o.value));
        const m = await storage.get("menu"); if (m?.value) setMenu(JSON.parse(m.value));
        const s = await storage.get("sales"); if (s?.value) setSales(JSON.parse(s.value));
      } catch (e) { }
    };
    load();
    const t = setInterval(() => setBtOn(btPrinter.connected), 2000);
    return () => clearInterval(t);
  }, []);

  const toast2 = useCallback((msg: string, type = "ok") => { setToast({ msg, type }); setTk(k => k + 1); setTimeout(() => setToast(null), 2500); }, []);

  const addToCart = useCallback((item: Item, variant: string, price: number) => {
    setCart(prev => {
      const key = item.id + "-" + variant;
      const ex = prev.find(c => c.key === key);
      if (ex) return prev.map(c => c.key === key ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { key, id: item.id, name: item.name, variant, price, qty: 1 }];
    });
    setTimeout(() => { if (cartRef.current) cartRef.current.scrollTop = cartRef.current.scrollHeight; }, 50);
  }, []);

  const tapItem = useCallback((item: Item) => {
    if (item.outOfStock) return;
    const v = [];
    if (item.reg != null) v.push({ l: "Regular", p: item.reg });
    if (item.large != null) v.push({ l: item.mambo != null ? "Jumbo" : "Large", p: item.large });
    if (item.mambo != null) v.push({ l: "Mambo", p: item.mambo });
    if (v.length === 1) addToCart(item, v[0].l, v[0].p!);
    else setVarM(item);
  }, [addToCart]);

  const changeQty = (key: string, d: number) => setCart(prev => prev.map(c => c.key === key ? { ...c, qty: c.qty + d } : c).filter(c => c.qty > 0));
  const removeItem = (key: string) => setCart(prev => prev.filter(c => c.key !== key));

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discVal = useMemo(() => { const d = parseFloat(disc) || 0; return discT === "%" ? Math.round(subtotal * d / 100) : Math.min(d, subtotal); }, [disc, discT, subtotal]);
  const afterD = subtotal - discVal;
  const tax = taxEnabled ? Math.round(afterD * (org.taxRate / 100) * 100) / 100 : 0;
  const total = afterD + tax;
  const cartIds = cart.map(c => c.id);

  const holdBill = () => {
    if (!cart.length) { toast2("Cart is empty", "err"); return; }
    const h = { billNo, items: cart, total, time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}` };
    setHeld(p => [...p, h]); setBillNo(genBillNo()); setCart([]); setDisc(""); toast2("Bill #" + h.billNo + " held");
  };
  const resumeHeld = (h: Partial<Bill>) => {
    if (cart.length) { toast2("Clear cart first", "err"); return; }
    if (h.items) setCart(h.items);
    if (h.billNo) setBillNo(h.billNo);
    setHeld(p => p.filter(x => x.billNo !== h.billNo)); toast2("Resumed #" + h.billNo);
  };
  const generateBill = () => {
    if (!cart.length) { toast2("Cart is empty", "err"); return; }
    const d = now;
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    const dateStr = `${month}/${day}/${year}`;
    const timeStr = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    const bill: Bill = {
      billNo,
      items: cart,
      subtotal,
      discount: discVal,
      taxEnabled,
      tax,
      total,
      paymentMode: payMode,
      staff,
      date: dateStr,
      time: timeStr
    };
    const ns = [...sales, bill]; setSales(ns); storage.set("sales", JSON.stringify(ns)).catch(() => { });
    setPrintM(bill); setBillNo(genBillNo()); setCart([]); setDisc(""); setPayMode("Cash"); toast2("Bill #" + bill.billNo + " done!");
  };
  const btPrint = async (txt: string) => {
    try {
      const d = concatBytes([CMD.INIT, CMD.CENTER, strBytes(org.name + "\n"), CMD.LEFT, strBytes(txt + "\n"), CMD.LF, CMD.CUT]);
      await btPrinter.print(d); toast2("Sent to printer!");
    } catch (e: any) { toast2("Print failed: " + e.message, "err"); }
  };
  const btConnect = () => setBtScanM(true);
  useEffect(() => { (window as any)._openBTScan = () => setBtScanM(true); return () => { delete (window as any)._openBTScan; }; }, []);
  const cycleStaff = () => setStaff(s => STAFF_LIST[(STAFF_LIST.indexOf(s) + 1) % STAFF_LIST.length]);

  const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
  const cats = Object.keys(menu);

  if (screen === "login") return <LoginScreen onLogin={(r) => { setRole(r); setScreen("pos"); }} />;

  return (
    <div className="pos-root">
      {/* HEADER */}
      <div className="header">
        <div className="h-brand">
          <div className="h-logo">{org.logo ? <img src={org.logo} alt="logo" /> : "🔥"}</div>
          <div><div className="h-title">{org.name.split(" ").slice(0, 4).join(" ")}</div><div className="h-sub">Flavortown · {role?.toUpperCase()}</div></div>
        </div>
        <div className="h-btns">
          <div style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 8px", borderRadius: 6, border: `1px solid ${G.border}`, background: G.card }}>
            <div className={`bt-dot ${btOn ? "bt-on" : "bt-off"}`} />
            <span style={{ fontSize: 10, color: G.muted, fontFamily: "'Barlow Condensed'", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".3px" }}>{btOn ? "BT Ready" : "BT Off"}</span>
          </div>
          <button className="nav-btn" onClick={btConnect}>📡 BT Connect</button>
          <button className="nav-btn" onClick={() => setHistM(true)}>📋 History</button>
          {role === "admin" && <button className="nav-btn" onClick={() => setRepM(true)}>📊 Reports</button>}
          <button className="nav-btn" onClick={() => setHeldM(true)}>⏸ Held{held.length > 0 ? <span style={{ color: G.amber }}> ({held.length})</span> : null}</button>
          {role === "admin" && <button className="nav-btn adm" onClick={() => setAdminM(true)}>⚙️ Admin</button>}
          <button className="nav-btn" onClick={() => setScreen("login")}>🚪</button>
        </div>
        <div style={{ textAlign: "right" }}><div className="h-clock">{timeStr}</div><div className="h-date">{dateStr}</div></div>
      </div>

      {/* MAIN */}
      <div className="main">
        <div className="menu-area">
          <div className="cat-tabs">
            {cats.map(cat => <div key={cat} className={`cat-tab ${activeCat === cat ? "act" : ""}`} onClick={() => setActiveCat(cat)}>{cat}</div>)}
          </div>
          <div className="grid-wrap">
            <div className="item-grid">
              {(menu[activeCat] || []).map(item => {
                const inCart = cartIds.includes(item.id);
                const qty = cart.filter(c => c.id === item.id).reduce((s, c) => s + c.qty, 0);
                const bp = item.reg ?? item.large;
                const hasV = (item.reg != null && item.large != null) || item.mambo != null;
                return (
                  <div key={item.id} className={`item-card ${inCart ? "ic" : ""} ${item.outOfStock ? "oos" : ""}`} onClick={() => tapItem(item)}>
                    {qty > 0 && <div className="iq-badge">{qty}</div>}
                    <div className="item-name">{item.name}</div>
                    <div className="item-foot">
                      <div><div className="item-price">₹{bp}</div>{hasV && <div className="item-hint">Tap for sizes</div>}</div>
                      {item.outOfStock ? <span className="badge badge-r">OUT</span> : inCart && <span className="badge badge-g">✓</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* CART */}
        <div className="cart-panel">
          <div className="cart-hd"><div className="cart-title">🛒 Order</div><div className="bill-no">#{billNo}</div></div>
          <div className="cart-items" ref={cartRef}>
            {cart.length === 0 ? <div className="cart-empty"><div style={{ fontSize: 30, opacity: .3 }}>🍽️</div><div>Tap items to add</div></div>
              : cart.map(ci => (
                <div key={ci.key} className="ci">
                  <div className="ci-info"><div className="ci-name">{ci.name}</div><div className="ci-var">{ci.variant} · ₹{ci.price}</div></div>
                  <div className="ci-ctrl">
                    <button className="ci-btn" onClick={() => changeQty(ci.key, -1)}>−</button>
                    <div className="ci-qty">{ci.qty}</div>
                    <button className="ci-btn" onClick={() => changeQty(ci.key, 1)}>+</button>
                  </div>
                  <div className="ci-price">₹{ci.qty * ci.price}</div>
                  <div className="ci-del" onClick={() => removeItem(ci.key)}>✕</div>
                </div>
              ))}
          </div>

          <div className="totals">
            <div className="totals-grand" onClick={() => setTotalsOpen(o => !o)}>
              <span className="gt-lbl">
                Total
                <span className={`gt-chevron ${totalsOpen ? "open" : ""}`}>▲</span>
              </span>
              <span className="gt-val">${total.toFixed(2)}</span>
            </div>
            <div className={`totals-slide ${totalsOpen ? "open" : ""}`}>
              <div className="totals-inner">
                <div className="t-row"><span className="t-lbl">Subtotal</span><span className="t-val">${subtotal.toFixed(2)}</span></div>
                <div className="t-row">
                  <span className="t-lbl">Discount</span>
                  <div className="disc-row">
                    <button className={`disc-t ${discT === "%" ? "on" : ""}`} onClick={e => { e.stopPropagation(); setDiscT("%"); }}>%</button>
                    <button className={`disc-t ${discT === "₹" ? "on" : ""}`} onClick={e => { e.stopPropagation(); setDiscT("$"); }}>$</button>
                    <input className="disc-in" type="number" value={disc} onChange={e => setDisc(e.target.value)} onClick={e => e.stopPropagation()} placeholder="0" min="0" />
                  </div>
                </div>
                {discVal > 0 && <div className="t-row"><span className="t-lbl">Disc Amt</span><span className="t-val" style={{ color: G.green }}>-${discVal.toFixed(2)}</span></div>}
                <div className="t-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer" }} onClick={e => { e.stopPropagation(); setTaxEnabled(v => !v); }}>
                    <div className={`pill ${taxEnabled ? "on" : ""}`}><div className="pill-dot" /></div>
                    <span className="t-lbl">Tax {org.taxRate}%</span>
                  </div>
                  <span className="t-val">{taxEnabled ? `$${tax.toFixed(2)}` : "—"}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pay-sec">
            <div className="pay-grid">
              {["Cash", "UPI", "Split", "Pending"].map(m => (
                <button key={m} className={`pay-btn ${payMode === m ? (m === "Pending" ? "psel" : "sel") : ""}`} onClick={() => setPayMode(m)}>
                  {m === "Cash" ? "💵 Cash" : m === "UPI" ? "📱 UPI" : m === "Split" ? "⚡ Split" : "⏳ Pending"}
                </button>
              ))}
            </div>
            <div className="act-grid">
              <button className="btn-hold" onClick={holdBill}>⏸ Hold</button>
              <button className="btn-bill" onClick={generateBill} disabled={!cart.length}>🧾 Bill</button>
              <button className="btn-clr" onClick={() => { setCart([]); setDisc(""); }}>✕ Clear Cart</button>
            </div>
          </div>
        </div>
      </div>

      {/* STATUS BAR */}
      <div className="status-bar">
        <div className="si"><div className="si-dot" /><span>Offline · Ready · {role?.toUpperCase()}</span></div>
        <div className="si-staff" onClick={cycleStaff} title="Tap to change staff">
          <div className="si-staff-dot" />
          <span>👨‍🍳 {staff}</span>
          <span style={{ fontSize: 9, opacity: .6 }}>▾</span>
        </div>
        <div className="si">Bills: {sales.length} · Rev: ${total.toFixed(2)}</div>
        <div className="si">HBS POS v9.5</div>
      </div>

      {varM && <VarModal item={varM} onClose={() => setVarM(null)} onAdd={addToCart} />}
      {btScanM && <BTScanModal onClose={() => setBtScanM(false)} onConnected={(name) => { setBtOn(true); toast2("✓ Connected: " + name); }} />}
      {printM && <PrintModal bill={printM} org={org} onClose={() => setPrintM(null)} btOn={btOn} onBTPrint={btPrint} />}
      {heldM && <HeldModal held={held} onResume={resumeHeld} onClose={() => setHeldM(false)} />}
      {repM && <ReportsModal sales={sales} onClose={() => setRepM(false)} />}
      {histM && <HistoryModal sales={sales} org={org} onClose={() => setHistM(false)} btOn={btOn} onBTPrint={btPrint} />}
      {adminM && role === "admin" && <AdminPanel org={org} setOrg={setOrg} menu={menu} setMenu={setMenu} adminPin={adminPin} setAdminPin={setAdminPin} btOn={btOn} setBtOn={setBtOn} onClose={() => setAdminM(false)} />}

      {toast && <div key={tk} className={`toast ${toast.type === "err" ? "err" : toast.type === "info" ? "info" : ""}`}>{toast.msg}</div>}
    </div>
  );
}
