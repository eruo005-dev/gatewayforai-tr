import Link from "next/link";

export const metadata = { title: "Şartlar — YapayGeçit" };

export default function Terms() {
  return (
    <main className="container" style={{ maxWidth: 720, padding: "48px 24px" }}>
      <Link href="/" className="mono" style={{ color: "var(--muted)" }}>← yapaygecit</Link>
      <h1 style={{ marginTop: 16 }}>Kullanım Şartları</h1>
      <p style={{ color: "var(--muted)" }}>Anlaşılır dil. Hukuki jargon yok.</p>

      <h2 style={{ fontSize: 20 }}>Hizmet</h2>
      <p style={{ color: "var(--muted)" }}>
        YapayGeçit, sağladığınız API anahtarlarıyla LLM isteklerini sağlayıcılara yönlendiren
        OpenAI uyumlu bir ağ geçididir. &quot;Olduğu gibi&quot; sunulmakta olup şu anda ücretsiz
        ve beta aşamasındadır.
      </p>

      <h2 style={{ fontSize: 20 }}>Sorumluluklarınız</h2>
      <p style={{ color: "var(--muted)" }}>
        Sağlayıcı hesaplarınızın, faturalandırmanızın ve hız limitlerinin sorumluluğu size aittir.
        Ağ geçidiniz üzerinden gönderilen isteklerin içeriğinden ve her sağlayıcının kullanım
        şartlarına ile yürürlükteki mevzuata uygunluktan siz sorumlusunuz.
      </p>

      <h2 style={{ fontSize: 20 }}>Taahhütlerimiz ve sınırlılıklarımız</h2>
      <p style={{ color: "var(--muted)" }}>
        İstemlerinizi veya yanıtlarınızı saklamıyoruz. Hizmeti kötüye kullanan ağ geçitlerini
        hız sınırlayabilir veya devre dışı bırakabiliriz. Herhangi bir garanti veya çalışma
        süresi güvencesi verilmez. Yasanın izin verdiği azami ölçüde sorumluluğumuz sıfırla
        sınırlıdır — bu ücretsiz bir hizmettir.
      </p>

      <h2 style={{ fontSize: 20 }}>Değişiklikler</h2>
      <p style={{ color: "var(--muted)" }}>
        Bu şartları güncelleyebiliriz. Önemli değişiklikler bu sayfada duyurulacaktır.
      </p>

      <h2 style={{ fontSize: 20 }}>İletişim</h2>
      <p style={{ color: "var(--muted)" }}>
        Sorular ve sorunlar için GitHub:{" "}
        <a
          href="https://github.com/eruo005-dev/yapaygecit/issues"
          style={{ color: "var(--accent)" }}
        >
          github.com/eruo005-dev/yapaygecit/issues
        </a>
        . Bağımsız bir geliştirici tarafından işletilmektedir.
      </p>
    </main>
  );
}
