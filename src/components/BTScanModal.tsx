import { useState } from 'react';
import { G } from '../constants';
import { btPrinter } from '../utils/printer';

interface BTScanModalProps {
  onClose: () => void;
  onConnected: (name: string) => void;
}

export function BTScanModal({ onClose, onConnected }: BTScanModalProps) {
  const [phase, setPhase] = useState("idle");
  const [foundDevice, setFoundDevice] = useState<BluetoothDevice | null>(null);
  const [errMsg, setErrMsg] = useState("");
  const [connName, setConnName] = useState("");

  const startScan = async () => {
    setPhase("scanning"); setErrMsg("");
    await new Promise(r => setTimeout(r, 600));
    try {
      const device = await btPrinter.requestDevice();
      setFoundDevice(device);
      setPhase("found");
    } catch (e: any) {
      setPhase("error");
      setErrMsg(e.msg || e.message || "Unknown error");
    }
  };

  const connectDevice = async () => {
    if (!foundDevice) return;
    setPhase("connecting");
    try {
      const name = await btPrinter.connectDevice(foundDevice);
      setConnName(name);
      setPhase("connected");
      setTimeout(() => { onConnected(name); onClose(); }, 1200);
    } catch (e: any) {
      setPhase("error");
      setErrMsg(e.msg || e.message || "Connection failed");
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal msm" onClick={e => e.stopPropagation()} style={{ maxWidth: 360 }}>
        <div className="m-hd">
          <span className="m-title">📡 Bluetooth Printer</span>
          <div className="m-close" onClick={onClose}>✕</div>
        </div>
        <div className="m-body" style={{ padding: "24px 20px" }}>
          {!btPrinter.isSupported && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🚫</div>
              <div style={{ fontSize: 16, color: G.red, marginBottom: 8 }}>Bluetooth Unavailable</div>
              <div style={{ fontSize: 12, color: G.muted, background: G.card, padding: 12, borderRadius: 10 }}>
                Use Chrome on Android/Desktop.
              </div>
            </div>
          )}

          {btPrinter.isSupported && phase === "idle" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 52, marginBottom: 14 }}>🖨️</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: G.text, marginBottom: 6 }}>Find Your Printer</div>
              <div style={{ fontSize: 11, color: G.muted, lineHeight: 1.7, marginBottom: 20 }}>
                Make sure printer is powered on and in pairing mode.
              </div>
              <button className="fb fb-p" onClick={startScan} style={{ width: "100%", padding: 14, fontSize: 14 }}>
                🔍 Search for Printers
              </button>
            </div>
          )}

          {phase === "scanning" && (
            <div style={{ textAlign: "center", padding: "10px 0" }}>
              <div style={{ fontSize: 40, marginBottom: 14 }}>🔍</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: G.text }}>Searching…</div>
              <div style={{ fontSize: 11, color: G.muted }}>A device picker will appear.</div>
            </div>
          )}

          {phase === "found" && foundDevice && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🖨️</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: G.text, marginBottom: 4 }}>Device Found</div>
              <div style={{ background: G.card, border: `1px solid ${G.green}`, borderRadius: 10, padding: 14, margin: "14px 0", display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, background: G.green, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🖨</div>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: G.white }}>{foundDevice.name || "Thermal Printer"}</div>
                  <div style={{ fontSize: 10, color: G.muted }}>Tap connect</div>
                </div>
                <div style={{ marginLeft: "auto", width: 10, height: 10, borderRadius: "50%", background: G.green }} />
              </div>
              <button className="fb fb-g" onClick={connectDevice} style={{ width: "100%", padding: 13, fontSize: 14, marginBottom: 8 }}>
                🔗 Connect
              </button>
              <button className="fb fb-s" onClick={() => setPhase("idle")} style={{ width: "100%", padding: 10, fontSize: 12 }}>
                ← Search Again
              </button>
            </div>
          )}

          {phase === "connecting" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 14 }}>🔗</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: G.text }}>Connecting…</div>
            </div>
          )}

          {phase === "connected" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: G.green, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 28 }}>✓</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: G.green }}>Connected!</div>
              <div style={{ fontSize: 12, color: G.muted }}>{connName}</div>
            </div>
          )}

          {phase === "error" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: G.red, marginBottom: 10 }}>Connection Failed</div>
              <div style={{ fontSize: 11, color: G.muted, background: G.card, border: `1px solid ${G.red}`, borderRadius: 10, padding: "12px 14px", textAlign: "left", lineHeight: 1.8, marginBottom: 14, whiteSpace: "pre-line" }}>
                {errMsg}
              </div>
              <button className="fb fb-p" onClick={() => setPhase("idle")} style={{ width: "100%", padding: 13, fontSize: 13 }}>
                🔄 Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
