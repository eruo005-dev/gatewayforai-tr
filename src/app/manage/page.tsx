"use client";

import Link from "next/link";
import { useState } from "react";

interface ConfigView {
  providers: Record<string, string>;
  fallbackChain: Array<{ provider: string; model: string }>;
  rateLimit: { rpm: number; tpm?: number };
  createdAt: string;
  usage: Array<Record<string, number | string>>;
}

interface SubKeyView {
  id: string;
  label: string;
  rpm?: number;
  tpm?: number;
  createdAt: string;
}

const RPM_OPTIONS = [10, 30, 60, 120, 300, 600, 1000];
const TPM_OPTIONS = [
  { value: 0, label: "Kapalı (token limiti yok)" },
  { value: 10_000, label: "10k token / dak" },
  { value: 50_000, label: "50k token / dak" },
  { value: 100_000, label: "100k token / dak" },
  { value: 500_000, label: "500k token / dak" },
  { value: 1_000_000, label: "1M token / dak" },
];

export default function Manage() {
  const [key, setKey] = useState("");
  const [cfg, setCfg] = useState<ConfigView | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [rotatedKey, setRotatedKey] = useState("");
  const [busy, setBusy] = useState(false);

  // Alt anahtar paneli durumu
  const [subKeys, setSubKeys] = useState<SubKeyView[] | null>(null);
  const [newSubLabel, setNewSubLabel] = useState("");
  const [newSubRpm, setNewSubRpm] = useState(0);
  const [newSubTpm, setNewSubTpm] = useState(0);
  const [newSubKey, setNewSubKey] = useState("");
  const [subBusy, setSubBusy] = useState(false);

  async function call(method: string, path = "/api/config", body?: unknown) {
    const res = await fetch(path, {
      method,
      headers: {
        Authorization: `Bearer ${key.trim()}`,
        ...(body ? { "content-type": "application/json" } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message ?? "İstek başarısız.");
    return json;
  }

  async function load() {
    setBusy(true); setError(""); setNotice(""); setSubKeys(null); setNewSubKey("");
    try {
      setCfg(await call("GET"));
      // Yapılandırma yüklendikten sonra alt anahtarları yükle
      const list = await call("GET", "/api/config/subkeys");
      setSubKeys(list);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  async function save() {
    setBusy(true); setError(""); setNotice("");
    try {
      const { rpm, tpm } = cfg!.rateLimit;
      await call("PATCH", "/api/config", {
        fallbackChain: cfg!.fallbackChain,
        rateLimit: { rpm, ...(tpm && tpm > 0 ? { tpm } : {}) },
      });
      setNotice("Kaydedildi.");
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  async function rotate() {
    if (!confirm("Anahtarı döndür? Mevcut anahtar hemen çalışmayı durdurur.")) return;
    setBusy(true); setError("");
    try {
      const { gatewayKey } = await call("POST", "/api/config/rotate");
      setKey(gatewayKey);
      setRotatedKey(gatewayKey);
      setNotice("Yeni anahtar oluşturuldu — şimdi kopyalayın, yalnızca bir kez gösterilir.");
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  async function destroy() {
    if (!confirm("Bu geçit yapılandırmasını kalıcı olarak sil?")) return;
    setBusy(true); setError("");
    try { await call("DELETE"); setCfg(null); setKey(""); setNotice("Yapılandırma silindi."); setSubKeys(null); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  function move(i: number, dir: -1 | 1) {
    setCfg((c) => {
      if (!c) return c;
      const chain = [...c.fallbackChain];
      const j = i + dir;
      if (j < 0 || j >= chain.length) return c;
      [chain[i], chain[j]] = [chain[j], chain[i]];
      return { ...c, fallbackChain: chain };
    });
  }

  async function createSub() {
    setSubBusy(true); setError(""); setNewSubKey("");
    try {
      const body: Record<string, unknown> = { label: newSubLabel.trim() };
      if (newSubRpm > 0) body.rpm = newSubRpm;
      if (newSubTpm > 0) body.tpm = newSubTpm;
      const { gatewayKey } = await call("POST", "/api/config/subkeys", body);
      setNewSubKey(gatewayKey);
      setNewSubLabel(""); setNewSubRpm(0); setNewSubTpm(0);
      // Listeyi yenile
      const list = await call("GET", "/api/config/subkeys");
      setSubKeys(list);
    } catch (e) { setError((e as Error).message); }
    finally { setSubBusy(false); }
  }

  async function revokeSub(id: string, label: string) {
    if (!confirm(`"${label}" alt anahtarını iptal et? Hemen çalışmayı durdurur.`)) return;
    setSubBusy(true); setError("");
    try {
      await call("DELETE", "/api/config/subkeys", { id });
      const list = await call("GET", "/api/config/subkeys");
      setSubKeys(list);
    } catch (e) { setError((e as Error).message); }
    finally { setSubBusy(false); }
  }

  return (
    <main className="container" style={{ maxWidth: 780, padding: "48px 24px" }}>
      <Link href="/" className="mono" style={{ color: "var(--muted)" }}>← yapaygecit</Link>
      <h1 style={{ marginTop: 16 }}>Ağ geçidinizi yönetin</h1>

      <div className="panel">
        <div className="field">
          <label>gw anahtarı</label>
          <input
            type="password"
            placeholder="gw_live_…"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <button className="btn" onClick={load} disabled={busy || !key.trim()}>Yükle</button>
        </div>
      </div>

      {notice && <p style={{ color: "var(--accent)", fontFamily: "var(--mono)", fontSize: 13 }}>{notice}</p>}
      {rotatedKey && (
        <div>
          <div className="keybox">{rotatedKey}</div>
          <button className="btn" onClick={() => navigator.clipboard.writeText(rotatedKey)}>Anahtarı kopyala</button>
        </div>
      )}
      {error && <p className="error-text">{error}</p>}

      {cfg && (
        <>
          <div className="panel">
            <h3>Sağlayıcılar</h3>
            <p className="hint">Anahtarlar maskelenmiştir. Anahtarı değiştirmek için yapılandırmayı silip yeniden oluşturun (ya da API üzerinden PATCH gönderin).</p>
            {Object.entries(cfg.providers).map(([p, masked]) => (
              <div className="field" key={p}>
                <label htmlFor={`masked-${p}`}>{p}</label>
                <input id={`masked-${p}`} value={masked} disabled />
              </div>
            ))}
          </div>

          <div className="panel">
            <h3>Yedek zinciri</h3>
            {cfg.fallbackChain.map((e, i) => (
              <div className="chain-row" key={`${e.provider}-${i}`}>
                <span className="order">{i + 1}</span>
                <span>{e.provider}/</span>
                <input
                  aria-label={`${e.provider} modeli`}
                  value={e.model}
                  onChange={(ev) =>
                    setCfg((c) => c && {
                      ...c,
                      fallbackChain: c.fallbackChain.map((x, j) =>
                        j === i ? { ...x, model: ev.target.value } : x),
                    })
                  }
                />
                <span className="arrows">
                  <button onClick={() => move(i, -1)} aria-label="Yukarı taşı">↑</button>
                  <button onClick={() => move(i, 1)} aria-label="Aşağı taşı">↓</button>
                </span>
              </div>
            ))}
            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="manage-rpm">RPM</label>
              <select
                id="manage-rpm"
                value={cfg.rateLimit.rpm}
                onChange={(e) =>
                  setCfg((c) => c && { ...c, rateLimit: { ...c.rateLimit, rpm: Number(e.target.value) } })
                }
              >
                {RPM_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n} istek / dak</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="manage-tpm">TPM (token/dak)</label>
              <select
                id="manage-tpm"
                value={cfg.rateLimit.tpm ?? 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCfg((c) => {
                    if (!c) return c;
                    const { tpm: _removed, ...rest } = c.rateLimit;
                    return { ...c, rateLimit: val > 0 ? { ...rest, tpm: val } : rest };
                  });
                }}
              >
                {TPM_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <button className="btn primary" onClick={save} disabled={busy}>Değişiklikleri kaydet</button>
          </div>

          {/* Alt anahtarlar paneli */}
          <div className="panel">
            <h3>Alt anahtarlar</h3>
            <p className="hint">
              Alt anahtarlar (<span className="mono">gw_sub_…</span>), sağlayıcılarınız üzerinden yönlendirilir; ancak kendi hız limiti kaplarına sahiptir ve bireysel olarak iptal edilebilir. Yapılandırmanızı okuyamaz veya değiştiremezler.
            </p>

            {subKeys && subKeys.length > 0 && (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginBottom: 16 }}>
                <thead>
                  <tr style={{ color: "var(--muted)", textAlign: "left" }}>
                    <th style={{ padding: "4px 8px 4px 0" }}>Etiket</th>
                    <th style={{ padding: "4px 8px" }}>Kimlik</th>
                    <th style={{ padding: "4px 8px" }}>RPM</th>
                    <th style={{ padding: "4px 8px" }}>TPM</th>
                    <th style={{ padding: "4px 8px" }}>Oluşturulma</th>
                    <th style={{ padding: "4px 0 4px 8px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {subKeys.map((sk) => (
                    <tr key={sk.id} style={{ borderTop: "1px solid var(--line)" }}>
                      <td style={{ padding: "6px 8px 6px 0" }}>{sk.label}</td>
                      <td style={{ padding: "6px 8px", fontFamily: "var(--mono)", fontSize: 12 }}>{sk.id}</td>
                      <td style={{ padding: "6px 8px" }}>{sk.rpm ?? "üst"}</td>
                      <td style={{ padding: "6px 8px" }}>{sk.tpm != null ? (sk.tpm >= 1_000_000 ? `${sk.tpm / 1_000_000}M` : `${sk.tpm / 1000}k`) : "üst"}</td>
                      <td style={{ padding: "6px 8px", color: "var(--muted)" }}>{sk.createdAt.slice(0, 10)}</td>
                      <td style={{ padding: "6px 0 6px 8px" }}>
                        <button
                          className="btn"
                          style={{ fontSize: 12, padding: "2px 8px", color: "var(--red)", borderColor: "var(--red)" }}
                          disabled={subBusy}
                          onClick={() => revokeSub(sk.id, sk.label)}
                        >
                          İptal et
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {subKeys && subKeys.length === 0 && (
              <p className="hint" style={{ marginBottom: 16 }}>Henüz alt anahtar yok.</p>
            )}

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
              <div className="field" style={{ margin: 0, flex: "1 1 180px" }}>
                <label htmlFor="sub-label">Etiket</label>
                <input
                  id="sub-label"
                  placeholder="ci-bot, salt-okuma, …"
                  value={newSubLabel}
                  maxLength={40}
                  onChange={(e) => setNewSubLabel(e.target.value)}
                />
              </div>
              <div className="field" style={{ margin: 0, flex: "0 0 auto" }}>
                <label htmlFor="sub-rpm">RPM geçersiz kılma</label>
                <select
                  id="sub-rpm"
                  value={newSubRpm}
                  onChange={(e) => setNewSubRpm(Number(e.target.value))}
                >
                  <option value={0}>Üst anahtardan devral</option>
                  {RPM_OPTIONS.map((n) => (
                    <option key={n} value={n}>{n} istek / dak</option>
                  ))}
                </select>
              </div>
              <div className="field" style={{ margin: 0, flex: "0 0 auto" }}>
                <label htmlFor="sub-tpm">TPM geçersiz kılma</label>
                <select
                  id="sub-tpm"
                  value={newSubTpm}
                  onChange={(e) => setNewSubTpm(Number(e.target.value))}
                >
                  {TPM_OPTIONS.map(({ value, label }) => (
                    <option key={value} value={value}>{value === 0 ? "Üst anahtardan devral" : label}</option>
                  ))}
                </select>
              </div>
              <button
                className="btn primary"
                onClick={createSub}
                disabled={subBusy || !newSubLabel.trim()}
                style={{ flex: "0 0 auto" }}
              >
                Alt anahtar oluştur
              </button>
            </div>

            {newSubKey && (
              <div style={{ marginTop: 16 }}>
                <p style={{ fontSize: 13, color: "var(--accent)", fontFamily: "var(--mono)" }}>
                  Yeni alt anahtar — şimdi kopyalayın, yalnızca bir kez gösterilir:
                </p>
                <div className="keybox">{newSubKey}</div>
                <button className="btn" onClick={() => navigator.clipboard.writeText(newSubKey)}>Anahtarı kopyala</button>
              </div>
            )}
          </div>

          <div className="panel">
            <h3>Kullanım — son 30 gün</h3>
            <p className="hint">Son 30 gün · yalnızca sayaçlar, istek içeriği saklanmaz.</p>
            <pre style={{ fontSize: 12.5, color: "var(--muted)", overflowX: "auto" }}>
              {"tarih        istekler  yük-devretme  hatalar\n" +
                cfg.usage
                  .map((d) =>
                    `${d.date}   ${String(d.requests).padStart(8)}  ${String(d.fallbacks).padStart(12)}  ${String(d.errors).padStart(7)}`)
                  .join("\n")}
            </pre>
          </div>

          <div className="panel">
            <h3>Tehlikeli bölge</h3>
            <p className="hint">Döndürme eski anahtarı anında geçersiz kılar. Silme kalıcıdır.</p>
            <button className="btn" onClick={rotate} disabled={busy} style={{ marginRight: 10 }}>
              Anahtarı döndür
            </button>
            <button className="btn" onClick={destroy} disabled={busy} style={{ color: "var(--red)", borderColor: "var(--red)" }}>
              Yapılandırmayı sil
            </button>
          </div>
        </>
      )}
    </main>
  );
}
