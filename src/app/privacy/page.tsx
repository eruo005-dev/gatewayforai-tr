import Link from "next/link";

export const metadata = { title: "Gizlilik — YapayGeçit" };

export default function Privacy() {
  return (
    <main className="container" style={{ maxWidth: 720, padding: "48px 24px" }}>
      <Link href="/" className="mono" style={{ color: "var(--muted)" }}>← yapaygecit</Link>
      <h1 style={{ marginTop: 16 }}>Gizlilik</h1>
      <p style={{ color: "var(--muted)" }}>Kısa versiyonu: biz bir boru hattıyız, veritabanı değil.</p>

      <h2 style={{ fontSize: 20 }}>Hiçbir zaman saklamadıklarımız</h2>
      <p style={{ color: "var(--muted)" }}>
        İstemleriniz, model yanıtlarınız, kullanıcılarınızın verileri. İstekler ağ geçidinden
        seçtiğiniz sağlayıcıya akarak geçer ve gider. İstek veya yanıt gövdelerinin hiçbir yerde,
        hiçbir zaman günlüğü tutulmaz. Sadece bize güvenmenizi istemiyoruz — ağ geçidi açık
        kaynak; doğrulayın:{" "}
        <a href="https://github.com/eruo005-dev/yapaygecit" style={{ color: "var(--accent)" }}>
          github.com/eruo005-dev/yapaygecit
        </a>.
      </p>

      <h2 style={{ fontSize: 20 }}>Sakladıklarımız</h2>
      <p style={{ color: "var(--muted)" }}>
        (1) Sağlayıcı API anahtarlarınız, AES-256-GCM ile şifreli — yalnızca sizin adınıza
        sağlayıcıları çağırmak için bellekte çözülür, hiçbir zaman günlüğe kaydedilmez,
        oluşturulduktan sonra bir daha gösterilmez.
        (2) Geçit anahtarınızın SHA-256 karma değeri — anahtarın kendisini kurtaramayız.
        (3) Günlük toplam sayaçlar (sağlayıcı başına istek / hata / yük devretme sayıları),
        30 gün boyunca saklanır, yalnızca kullanımınızı göstermek için kullanılır.
      </p>

      <h2 style={{ fontSize: 20 }}>Silme</h2>
      <p style={{ color: "var(--muted)" }}>
        Yapılandırmanızı istediğiniz zaman{" "}
        <Link href="/manage" style={{ color: "var(--accent)" }}>/manage</Link> adresinden silin
        — anahtarlar ve sayaçlar anında ve geri döndürülemez biçimde kaldırılır.
      </p>

      <h2 style={{ fontSize: 20 }}>Üçüncü taraflar</h2>
      <p style={{ color: "var(--muted)" }}>
        Barındırma: Vercel. Depolama: Upstash (Redis). Trafiğiniz aynı zamanda yapılandırdığınız
        LLM sağlayıcılarına ulaşır; bu sağlayıcıların kendi şartları geçerlidir.
      </p>
    </main>
  );
}
