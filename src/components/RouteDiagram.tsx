const PROVIDERS = [
  "OpenAI", "Anthropic", "Gemini", "Groq", "Mistral", "Together", "DeepSeek", "OpenRouter",
];

// Sekiz sağlayıcı düğümü için dikey konumlar
const ys = [36, 84, 132, 180, 228, 276, 324, 372];
// Ağ geçidinden (360,204) sağlayıcı düğümüne x=590 yolu
const path = (y: number) => `M 372 204 C 470 204, 480 ${y}, 588 ${y}`;
const DOWN = 2; // "çöken" sağlayıcının indeksi (Gemini satırı)

export default function RouteDiagram() {
  return (
    <svg
      viewBox="0 0 720 408"
      role="img"
      aria-label="İstekler ağ geçidinden 8 sağlayıcıya akar; biri arızalandığında trafik otomatik olarak yeniden yönlendirilir"
      style={{ width: "100%", maxWidth: 760, display: "block", margin: "48px auto 0" }}
    >
      <defs>
        <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* istemci → ağ geçidi çizgisi */}
      <path d="M 132 204 L 288 204" stroke="#222228" strokeWidth="1.5" fill="none" />
      {/* ağ geçidi → sağlayıcı eğrileri */}
      {ys.map((y, i) => (
        <path key={i} d={path(y)} stroke="#222228" strokeWidth="1.5" fill="none" />
      ))}

      {/* istemci düğümü */}
      <rect x="40" y="186" width="92" height="36" rx="8" fill="#101013" stroke="#222228" />
      <text x="86" y="208" textAnchor="middle" fill="#8e8e97" fontSize="12" fontFamily="var(--mono)">
        gw_live_…
      </text>

      {/* ağ geçidi düğümü */}
      <rect x="288" y="178" width="84" height="52" rx="10" fill="#101013" stroke="#00ff88" filter="url(#glow)" />
      <text x="330" y="201" textAnchor="middle" fill="#00ff88" fontSize="11" fontFamily="var(--mono)">
        AĞ GEÇİDİ
      </text>
      <text x="330" y="216" textAnchor="middle" fill="#8e8e97" fontSize="9" fontFamily="var(--mono)">
        yönlendir·sınırla·yeniden dene
      </text>

      {/* sağlayıcı düğümleri */}
      {PROVIDERS.map((name, i) => (
        <g key={name}>
          <rect x="588" y={ys[i] - 14} width="106" height="28" rx="7" fill="#101013"
            stroke={i === DOWN ? "#ff4d5e" : "#222228"}>
            {i === DOWN && (
              <animate attributeName="stroke" values="#222228;#222228;#ff4d5e;#ff4d5e;#222228"
                keyTimes="0;0.45;0.5;0.85;1" dur="8s" repeatCount="indefinite" />
            )}
          </rect>
          <text x="641" y={ys[i] + 4} textAnchor="middle" fill="#8e8e97" fontSize="11" fontFamily="var(--mono)">
            {name}
            {i === DOWN && (
              <animate attributeName="fill" values="#8e8e97;#8e8e97;#ff4d5e;#ff4d5e;#8e8e97"
                keyTimes="0;0.45;0.5;0.85;1" dur="8s" repeatCount="indefinite" />
            )}
          </text>
        </g>
      ))}

      {/* sağlıklı sağlayıcılara sürekli nabız */}
      {[0, 1, 4, 6].map((target, i) => (
        <circle key={target} r="3.5" fill="#00ff88" filter="url(#glow)" className="rd-pulse">
          <animateMotion dur="2.6s" begin={`${i * 0.65}s`} repeatCount="indefinite"
            path={path(ys[target])} />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1"
            dur="2.6s" begin={`${i * 0.65}s`} repeatCount="indefinite" />
        </circle>
      ))}

      {/* istemci → ağ geçidi besleme nabzı */}
      <circle r="3.5" fill="#00ff88" filter="url(#glow)" className="rd-pulse">
        <animateMotion dur="1.3s" repeatCount="indefinite" path="M 132 204 L 288 204" />
      </circle>

      {/* yeniden yönlendirme senaryosu: nabız 8s döngüsünün ilk yarısında çöken sağlayıcıya gider,
          ardından kesinti penceresinde bir sonraki yolu görünür biçimde alır */}
      <circle r="3.5" fill="#00ff88" filter="url(#glow)" className="rd-pulse">
        <animateMotion dur="2s" begin="0s;reroute-a.end+6s" id="reroute-ok" path={path(ys[DOWN])} />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="2s"
          begin="0s;reroute-a.end+6s" />
      </circle>
      <circle r="3.5" fill="#00ff88" filter="url(#glow)" className="rd-pulse">
        <animateMotion dur="2s" begin="reroute-ok.end+2s" id="reroute-a" path={path(ys[DOWN + 1])} />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="2s"
          begin="reroute-ok.end+2s" />
      </circle>
    </svg>
  );
}
