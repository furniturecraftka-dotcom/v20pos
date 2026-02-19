import { useState } from 'react';
import { G, CMD } from '../constants';
import { btPrinter } from '../utils/printer';
import { concatBytes, strBytes } from '../utils/helpers';

interface PrinterTabProps {
  btOn: boolean;
  setBtOn: (on: boolean) => void;
  onOpenScan: () => void;
}

export function PrinterTab({ btOn, setBtOn, onOpenScan }: PrinterTabProps) {
  const [msg, setMsg] = useState("");
  const disconnect = () => { btPrinter.disconnect(); setBtOn(false); setMsg("Disconnected"); };
  const test = async () => {
    if (!btPrinter.connected) { setMsg("✗ Not connected — connect a printer first"); return; }
    try {
      const d = concatBytes([CMD.INIT, CMD.CENTER, strBytes("=== TEST PRINT ===\n"), CMD.LEFT, strBytes("H.B.S Kabab Corner\nPrinter OK!\n"), CMD.LF, CMD.CUT]);
      await btPrinter.print(d); setMsg("✓ Test print sent!");
    } catch (e: any) { setMsg("✗ " + e.message); }
  };
  const lastId = localStorage.getItem('hbs_pos_last_device');
  return (
    <div style={{ maxWidth: 370 }}>
      <div style={{ padding: 14, background: G.bg, borderRadius: 9, border: "1px solid " + (btOn ? G.green : G.border), marginBottom: 14, transition: "border-color .3s" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: btOn ? 6 : 0 }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: btOn ? G.green : G.muted, transition: "background .3s" }} />
          <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 14, fontWeight: 700, color: btOn ? G.green : G.text, textTransform: "uppercase", transition: "color .3s" }}>
            {btOn ? "Connected: " + btPrinter.deviceName : "Not Connected"}
          </span>
        </div>
        {btOn && <div style={{ fontSize: 10, color: G.muted, paddingLeft: 20 }}>ESC/POS Thermal Printer · Ready</div>}
        {msg && <div style={{ fontSize: 11, color: msg.startsWith("✓") ? G.green : G.red, marginTop: 6, paddingLeft: 20 }}>{msg}</div>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {!btOn
          ? <button className="fb fb-p" style={{ padding: 13, fontSize: 13 }} onClick={onOpenScan}>📡 Search &amp; Connect Printer</button>
          : <button className="fb fb-s" style={{ padding: 13, fontSize: 13 }} onClick={disconnect}>🔌 Disconnect Printer</button>
        }
        <button className="fb fb-g" style={{ padding: 13, fontSize: 13 }} onClick={test} disabled={!btOn}>🖨 Send Test Print</button>
        {!btOn && lastId && (
          <div style={{ marginTop: 8, fontSize: 11, color: G.amber, textAlign: "center" }}>
            ℹ️ Last used printer was {lastId}. Please reconnect manually.
          </div>
        )}
      </div>
      <div style={{ marginTop: 20, fontSize: 11, color: G.muted, lineHeight: 1.85, background: G.card, borderRadius: 10, padding: "14px", border: "1px solid " + G.border }}>
        <div style={{ fontWeight: 700, color: G.text, marginBottom: 7, fontSize: 10, letterSpacing: ".5px", textTransform: "uppercase" }}>📋 Setup Guide</div>
        <div>1. Power on your Bluetooth thermal printer</div>
        <div>2. Pair it in your phone Bluetooth Settings first</div>
        <div>3. Click Search &amp; Connect Printer above</div>
        <div>4. Select your printer from the popup list</div>
        <div>5. Send a test print to confirm</div>
        <div style={{ marginTop: 9, paddingTop: 9, borderTop: "1px solid " + G.border, color: G.amber }}>✓ 58mm &amp; 80mm ESC/POS supported</div>
        <div style={{ marginTop: 3, color: G.muted }}>Requires Chrome on Android or Desktop</div>
      </div>
    </div>
  );
}
