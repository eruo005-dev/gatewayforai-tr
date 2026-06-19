"use client";

import Link from "next/link";
import { useState } from "react";

const PROVIDERS = [
  { id: "openai", label: "OpenAI", defaultModel: "gpt-4o" },
  { id: "anthropic", label: "Anthropic", defaultModel: "claude-sonnet-4-6" },
  { id: "gemini", label: "Google Gemini", defaultModel: "gemini-2.0-flash" },
  { id: "groq", label: "Groq", defaultModel: "llama-3.3-70b-versatile" },
  { id: "mistral", label: "Mistral", defaultModel: "mistral-large-latest" },
  { id: "together", label: "Together", defaultModel: "meta-llama/Llama-3.3-70B-Instruct-Turbo" },
  { id: "deepseek", label: "DeepSeek", defaultModel: "deepseek-chat" },
  { id: "openrouter", label: "OpenRouter", defaultModel: "openrouter/auto" },
] as const;

type Validity = "unknown" | "checking" | "ok" | "bad";

export default function Start() {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [valid, setValid] = useState<Record<string, Validity>>({});
  const [chain, setChain] = useState<Array<{ provider: string; model: string }>>([]);
  const [rpm, setRpm] = useState(60);
  const [tpm, setTpm] = useState(0); // 0 = kapalı
  const [gatewayKey, setGatewayKey] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function setKey(provider: string, value: string) {
    setKeys((k) => ({ ...k, [provider]: value }));
    setValid((v) => ({ ...v, [provider]: "unknown" }));
    setChain((c) => {
      const has = c.some((e) => e.provider === provider);
      if (value.trim() && !has) {
        const def = PROVIDERS.find((p) => p.id === provider)!;
        return [...c, { provider, model: def.defaultModel }];
      }
      if (!value.trim() && has) return c.filter((e) => e.provider !== provider);
      return c;
    });
  }

  async function validate(provider: string) {
    const key = keys[provider]?.trim();
    if (!key) return;
    setValid((v) => ({ ...v, [provider]: "checking" }));
    try {
      const res = await fetch("/api/validate-key", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ provider, key }),
      });
      const { valid: ok } = await res.json();
      setValid((v) => ({ ...v, [provider]: ok ? "ok" : "bad" }));
    } catch {
      setValid((v) => ({ ...v, [provider]: "bad" }));
    }
  }

  function move(i: number, dir: -1 | 1) {
    setChain((c) => {
      const next = [...c];
      const j = i + dir;
      if (j < 0 || j >= next.length) return c;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  async function create() {
    setBusy(true);
    setError("");
    try {
      const providers = Object.fromEntries(
        Object.entries(keys).filter(([, v]) => v.trim()).map(([p, v]) => [p, v.trim()]),
      );
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ providers, fallbackChain: chain, rateLimit: { rpm, ...(tpm > 0 && { tpm }) } }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? "Bir şeyler ters gitti.");
      setGatewayKey(json.gatewayKey);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // TR örneği: barındırılan TR örneği henüz ayrıca dağıtılmadığından çalışan mevcut URL kullanılıyor
  const HOSTED_URL = "https://gatewayforai-pq8sxjetz-support-6002s-projects.vercel.app/v1";

  const snippet = (key: string) => ({
    js: `import OpenAI from "openai";

// YapayGeçit — baseURL'i ağ geçidine yönlendir
const client = new OpenAI({
  baseURL: "${HOSTED_URL}",
  apiKey: "${key}",
});

const res = await client.chat.completions.create({
  model: "auto",
  messages: [{ role: "user", content: "Merhaba" }],
});`,
    py: `from openai import OpenAI

# YapayGeçit — baseURL'i ağ geçidine yönlendir
client = OpenAI(base_url="${HOSTED_URL}", api_key="${key}")
res = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Merhaba"}],
)`,
    curl: `curl ${HOSTED_URL}/chat/completions \\
  -H "Authorization: Bearer ${key}" \\
  -H "Content-Type: application/json" \\
  -d '{"model": "auto", "messages": [{"role": "user", "content": "Merhaba"}]}'`,
  });

  if (gatewayKey) {
    const s = snippet(gatewayKey);
    return (
      <main className="container" style={{ maxWidth: 780, padding: "48px 24px" }}>
        <h1>Ağ geçidiniz hazır.</h1>
        <div className="panel">
          <h3>Geçit anahtarı — bir kez gösterilir, bir daha gösterilmez</h3>
          <p className="hint">Yalnızca karma değeri saklanır. Şimdi kopyalayın.</p>
          <div className="keybox">{gatewayKey}</div>
          <button className="btn primary" onClick={() => navigator.clipboard.writeText(gatewayKey)}>
            Anahtarı kopyala
          </button>
        </div>
        {([["JavaScript", s.js], ["Python", s.py], ["curl", s.curl]] as const).map(([label, code]) => (
          <div className="panel" key={label}>
            <h3>{label}</h3>
            <pre style={{ fontSize: 12.5, overflowX: "auto", color: "var(--muted)" }}>{code}</pre>
          </div>
        ))}
        <p style={{ color: "var(--muted)" }}>
          Bu yapılandırmayı istediğiniz zaman anahtarınızla{" "}
          <Link href="/manage" style={{ color: "var(--accent)" }}>/manage</Link> adresinden yönetin.
        </p>
      </main>
    );
  }

  return (
    <main className="container" style={{ maxWidth: 780, padding: "48px 24px" }}>
      <Link href="/" className="mono" style={{ color: "var(--muted)" }}>← yapaygecit</Link>
      <h1 style={{ marginTop: 16 }}>Ağ geçidini oluştur</h1>
      <p style={{ color: "var(--muted)", marginBottom: 32 }}>
        Üç adım, yaklaşık 30 saniye. Anahtarlar AES-256-GCM ile şifrelenir ve bir daha gösterilmez.
      </p>

      <div className="panel">
        <h3>1 · Sağlayıcı anahtarları</h3>
        <p className="hint">Herhangi bir alt küme yapıştırın. Anahtarlar sağlayıcı üzerinden canlı doğrulanır.</p>
        {PROVIDERS.map((p) => (
          <div className="field" key={p.id}>
            <label htmlFor={`key-${p.id}`}>{p.label}</label>
            <input
              id={`key-${p.id}`}
              type="password"
              placeholder={`${p.label} API anahtarı (isteğe bağlı)`}
              value={keys[p.id] ?? ""}
              onChange={(e) => setKey(p.id, e.target.value)}
              onBlur={() => validate(p.id)}
            />
            <span className={`badge ${valid[p.id] === "ok" ? "ok" : valid[p.id] === "bad" ? "bad" : ""}`}>
              {valid[p.id] === "ok" ? "✓" : valid[p.id] === "bad" ? "✗" : valid[p.id] === "checking" ? "…" : ""}
            </span>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3>2 · Yedek zinciri</h3>
        <p className="hint">
          Sıra, model &quot;auto&quot; olduğunda kimin önce yanıt vereceğini belirler. Model adlarını serbestçe düzenleyin.
        </p>
        {chain.length === 0 && <p className="hint">Zincirinizi oluşturmak için yukarıya bir sağlayıcı anahtarı ekleyin.</p>}
        {chain.map((e, i) => (
          <div className="chain-row" key={e.provider}>
            <span className="order">{i + 1}</span>
            <span>{e.provider}/</span>
            <input
              aria-label={`${e.provider} modeli`}
              value={e.model}
              onChange={(ev) =>
                setChain((c) => c.map((x, j) => (j === i ? { ...x, model: ev.target.value } : x)))
              }
            />
            <span className="arrows">
              <button onClick={() => move(i, -1)} aria-label="Yukarı taşı">↑</button>
              <button onClick={() => move(i, 1)} aria-label="Aşağı taşı">↓</button>
            </span>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3>3 · Hız sınırı</h3>
        <p className="hint">Geçit anahtarınız üzerinden dakikada izin verilen istek sayısı.</p>
        <div className="field">
          <label htmlFor="rpm">RPM</label>
          <select id="rpm" value={rpm} onChange={(e) => setRpm(Number(e.target.value))}>
            {[10, 30, 60, 120, 300, 600, 1000].map((n) => (
              <option key={n} value={n}>{n} istek / dak</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="tpm">TPM (token/dak)</label>
          <select id="tpm" value={tpm} onChange={(e) => setTpm(Number(e.target.value))}>
            <option value={0}>Kapalı (token limiti yok)</option>
            <option value={10_000}>10k token / dak</option>
            <option value={50_000}>50k token / dak</option>
            <option value={100_000}>100k token / dak</option>
            <option value={500_000}>500k token / dak</option>
            <option value={1_000_000}>1M token / dak</option>
          </select>
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      <button className="btn primary" disabled={busy || chain.length === 0} onClick={create}>
        {busy ? "Oluşturuluyor…" : "Ağ geçidini oluştur →"}
      </button>
    </main>
  );
}
