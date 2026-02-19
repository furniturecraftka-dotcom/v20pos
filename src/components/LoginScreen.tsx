import { useState, useEffect } from 'react';
import { G, DEFAULT_PIN } from '../constants';
import { storage } from '../utils/storage';

interface LoginScreenProps {
  onLogin: (role: string) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [role, setRole] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [aPin, setAPin] = useState(DEFAULT_PIN);

  useEffect(() => {
    storage.get("adminPin").then(r => { if (r?.value) setAPin(r.value); }).catch(() => { });
  }, []);

  const pressKey = (k: string) => {
    if (pin.length >= 4) return;
    const np = pin + k; setPin(np); setErr("");
    if (np.length === 4) {
      setTimeout(() => {
        if (np === aPin) onLogin("admin");
        else { setErr("Wrong PIN"); setPin(""); }
      }, 200);
    }
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">🔥</div>
        <div className="login-title">H.B.S Kabab Corner</div>
        <div className="login-sub">POS v9.5 · Flavortown</div>
        {!role ? (
          <>
            <div style={{ fontSize: 12, color: G.muted, marginBottom: 13 }}>Select your role to continue</div>
            <div className="role-grid">
              <div className={`role-btn ${role === "admin" ? "sel" : ""}`} onClick={() => setRole("admin")}>
                <div className="role-icon">🔐</div><div className="role-lbl">Admin</div><div className="role-hint">4-digit PIN</div>
              </div>
              <div className="role-btn" onClick={() => onLogin("staff")}>
                <div className="role-icon">👨‍🍳</div><div className="role-lbl">Staff</div><div className="role-hint">No PIN needed</div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 12, color: G.muted, marginBottom: 13 }}>Enter Admin PIN</div>
            <div className="pin-display">{[0, 1, 2, 3].map(i => <div key={i} className={`pin-dot ${i < pin.length ? "on" : ""}`} />)}</div>
            <div className="pin-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <div key={n} className="pin-key" onClick={() => pressKey(String(n))}>{n}</div>)}
              <div className="pin-key" style={{ fontSize: 12, color: G.muted }} onClick={() => setRole(null)}>← Back</div>
              <div className="pin-key" onClick={() => pressKey("0")}>0</div>
              <div className="pin-key" onClick={() => setPin(p => p.slice(0, -1))}>⌫</div>
            </div>
            <div className="pin-err">{err}</div>
          </>
        )}
      </div>
    </div>
  );
}
