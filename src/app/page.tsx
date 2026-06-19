import Link from "next/link";
import RouteDiagram from "@/components/RouteDiagram";
import Terminal from "@/components/Terminal";

const FEATURES = [
  ["[~>]", "Otomatik yük devretme", "Bir sağlayıcı 429 ya da 500 döndürdü mü? İstek, zincirinizdeki bir sonraki sağlayıcıya anında yönlendirilir. İstek otomatik olarak yeniden denenir."],
  ["[##]", "Hız sınırlama", "Sizin belirlediğiniz, anahtar başına kayan pencere limitleri. Dizine giren döngülerden ve kötüye kullanımdan bütçenizi koruyun."],
  ["[8x]", "Sekiz sağlayıcı", "OpenAI, Anthropic, Gemini, Groq, Mistral, Together, DeepSeek, OpenRouter — tek uç nokta, tek anahtar."],
  ["[->]", "Doğrudan uyumlu", "OpenAI SDK ve Anthropic SDK ile uyumlu. baseURL ve anahtarı değiştirin. Geçiş bu kadar."],
  ["[:|]", "Sıfır veri saklama", "İstemleriniz ve yanıtlarınız geçit üzerinden akar ve gider. Şifreli anahtarlar ile sayaçlar saklanır — içerik asla."],
  ["[no]", "Kayıt gerekmez", "Hesap yok, e-posta yok, satış görüşmesi yok. Anahtarları yapıştır, geçit anahtarını al, gönderiye hazır."],
] as const;

const FAQ = [
  ["OpenAI/Anthropic anahtarım güvende mi?", "Anahtarlar, depoya dokunmadan önce AES-256-GCM ile şifrelenir; yalnızca seçtiğiniz sağlayıcıyı çağırmak için bellekte çözülür. Hiçbir zaman günlüğe kaydedilmez, bir daha gösterilmez ve yapılandırmanızı istediğiniz zaman döndürebilir ya da silebilirsiniz."],
  ["İstemlerimi saklıyor musunuz?", "Hayır. İstekler ve yanıtlar ağ geçidinden akarak geçer, kalıcı olarak depolanmaz. Yalnızca kullanımınızı görebilmeniz için toplam sayaçlar (günlük istek sayıları) tutulur — içerik asla."],
  ["Bir sağlayıcı çöktüğünde ne olur?", "Model \"auto\" ise ağ geçidi, 429, 5xx hataları ve zaman aşımlarında yedek zincirinizdeki sonraki sağlayıcıyı — en fazla 3 atlama — yeniden dener. Bunun gerçekleştiğini bildiren bir x-gateway-fallback-count başlığı alırsınız."],
  ["Akış (streaming) çalışıyor mu?", "Evet. SSE akışı doğrudan iletilir; Anthropic modelleri için de geçerlidir (anında OpenAI parça biçimine çevrilir)."],
  ["Maliyeti ne kadar?", "Ağ geçidi ücretsizdir. Sağlayıcılara kendi anahtarlarınızla doğrudan ödeme yaparsınız — faturalandırmanıza hiç dokunmayız."],
  ["Geçit anahtarımı kaybettim.", "Anahtarlar kurtarılamaz (yalnızca karma değeri saklanır). /start adresinde 30 saniyede yeni bir yapılandırma oluşturun."],
  ["Geçit anahtarım çalınırsa ne olur?", "Siz harekete geçene kadar yapılandırılmış sağlayıcılarınız üzerinden istek yapabilirler (sağlayıcı kredinizi harcarlar) — ham sağlayıcı anahtarlarınızı asla okuyamazlar; bu anahtarlar şifrelidir ve hiçbir uç nokta tarafından döndürülmez. Bir sızıntıdan şüphelendiğiniz anda /manage adresinden yapılandırmayı döndürün ya da silin."],
  ["Ücretsiz kalacak mı?", "Ağ geçidi açık kaynak (MIT) ve barındırılan örnek ücretsiz. BYOK işletme maliyetlerimizi sıfıra yakın tutar, dolayısıyla faturalandıracak bir şey yok. Kendi sunucunuzda çalıştırın, her anlamda ücretsizdir."],
  ["Akış sırasında yük devretme çalışıyor mu?", "Yük devretme, ilk token öncesindeki hatalar ve zaman aşımlarında tetiklenir — isteği kabul eden ama hiç çıktı üretmeyen bir sağlayıcı (kaynakta ölen bir akış) otomatik olarak bir sonraki sağlayıcıya devredilir. Çıktı başladığında akış taahhüt edilir ve iletilir; ortasında ölen bir akış henüz yeniden denenmez."],
  ["Bunu kim işletiyor — neden ücretsiz?", "YapayGeçit bağımsız bir geliştirici tarafından inşa edilip işletilmektedir — VC yok, satın alma kaygısı yok. Beta sürecinde ücretsiz kalıyor çünkü BYOK maliyetlerimizi sıfıra yakın tutar: sağlayıcı anahtarlarını siz getirirsiniz, biz yalnızca yönlendiririz. Tüm kaynak kodu GitHub'da açık kaynak olarak mevcuttur; kendi uptime izlemenizi kurmak isterseniz /api/health herkese açıktır."],
  ["Gerçekten ücretsiz mi?", "Evet. Ağ geçidi açık kaynak (MIT) ve barındırılan örnek ücretsizdir — kendi sağlayıcı anahtarlarınızı getirirsiniz (BYOK), dolayısıyla size faturalandıracak bir şey yoktur. Kendi sunucunuzda çalıştırın, her anlamda ücretsizdir: kendi altyapınız, kendi anahtarlarınız, kendi verileriniz."],
  ["Kendi sunucumda çalıştırabilir miyim?", "Kesinlikle — zaten amaç bu. Vercel'e tek tıkla dağıtım ve ücretsiz bir Upstash Redis veritabanıyla kendi özel ağ geçidinize sahip olursunuz. Barındırılan örnek de tam olarak aynı açık kaynak kodu çalıştırır. Dağıtım butonu ve kurulum için GitHub'daki README'ye bakın."],
] as const;

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">İçeriğe geç</a>
      <div className="container">
        <nav className="nav">
          <Link href="/" className="logo">yapay<span>geçit</span></Link>
          <div className="links">
            <a href="#features">Özellikler</a>
            <a href="#how">Nasıl çalışır</a>
            <a href="#faq">SSS</a>
            <a href="https://github.com/eruo005-dev/yapaygecit" target="_blank" rel="noopener noreferrer">GitHub</a>
            <Link href="/manage">Yönet</Link>
            <Link href="/start" style={{ color: "var(--accent)" }}>Başla →</Link>
          </div>
        </nav>
      </div>

      <main id="main">
      <div className="container">
        <section className="hero">
          <a
            href="https://github.com/eruo005-dev/yapaygecit"
            className="oss-badge"
            target="_blank"
            rel="noopener noreferrer"
          >
            ★ Ücretsiz &amp; açık kaynak · MIT lisanslı
          </a>
          <h1>Tek uç nokta.<br />Sekiz sağlayıcı.<br /><em>Dahili yük devretme.</em></h1>
          <p className="sub">
            Otomatik yedek yönlendirme ve hız sınırlama özelliklerine sahip OpenAI uyumlu
            LLM ağ geçidi. Kendi anahtarlarını getir. Kayıt yok, fiyat farkı yok, istem saklaması yok.
          </p>
          <div className="cta-row">
            <Link href="/start" className="btn primary">Ağ geçidini oluştur — 30sn</Link>
            <a href="#how" className="btn">Nasıl çalışır</a>
            <a
              href="https://github.com/eruo005-dev/yapaygecit"
              className="btn"
              target="_blank"
              rel="noopener noreferrer"
            >{"GitHub'da yıldız ver →"}</a>
          </div>
          <RouteDiagram />
        </section>
      </div>

      <section className="section" id="demo">
        <div className="container">
          <span className="kicker">canlı davranış</span>
          <h2>Yük devretmeyi izleyin</h2>
          <p className="lead">OpenAI bu isteği hız sınırıyla kesti. Kimse fark etmedi.</p>
          <Terminal />
        </div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <span className="kicker">özellikler</span>
          <h2>LLM çağrılarınızın hak ettiği altyapı</h2>
          <p className="lead">Uygulamanız ile model API'leri arasındaki her şey, halloldu.</p>
          <div className="grid">
            {FEATURES.map(([ico, title, body]) => (
              <div className="card" key={title}>
                <span className="ico">{ico}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="kicker">sağlayıcılar</span>
          <h2>Hepsine yönlendirin</h2>
          <p className="lead">Anahtarınız olan sağlayıcıları istediğiniz sırayla karıştırın.</p>
          <div className="providers">
            {["OpenAI", "Anthropic", "Google Gemini", "Groq", "Mistral", "Together", "DeepSeek", "OpenRouter"].map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="opensource">
        <div className="container">
          <span className="kicker">açık kaynak</span>
          <h2>Sonsuza dek ücretsiz, sizin çalıştırmanız için</h2>
          <p className="lead">Kod herkese açık, barındırılan örnek ücretsiz ve kendiniz çalıştırabilirsiniz. Size uyanı seçin.</p>
          <div className="grid">
            <div className="card">
              <span className="ico">[MIT]</span>
              <h3>MIT lisanslı</h3>
              <p>Kullanın, fork edin, barındırın, üzerine iş kurun. Kısıtlama yok.</p>
            </div>
            <div className="card">
              <span className="ico">[^v]</span>
              <h3>Tek tıkla kendi sunucunuzda</h3>
              <p>{"README'deki butonla Vercel'e kendi örneğinizi dağıtın. Ücretsiz Upstash Redis ile. Kendi anahtarlarınız, kendi altyapınız."}</p>
            </div>
            <div className="card">
              <span className="ico">[**]</span>
              <h3>Ya da ücretsiz barındırılan örneği kullanın</h3>
              <p>{"Kayıt yok, BYOK, bize ödeme yok. Genel örnek, GitHub'da gördüğünüz kodun aynısını çalıştırır."}</p>
            </div>
          </div>
          <div className="cta-row" style={{ marginTop: 40 }}>
            <a
              href="https://github.com/eruo005-dev/yapaygecit"
              className="btn primary"
              target="_blank"
              rel="noopener noreferrer"
            >{"GitHub'da kaynağı görüntüle →"}</a>
            <a
              href="https://github.com/eruo005-dev/yapaygecit#readme"
              className="btn"
              target="_blank"
              rel="noopener noreferrer"
            >{"Belgeleri oku →"}</a>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="container">
          <span className="kicker">nasıl çalışır</span>
          <h2>Üç adımda hazır</h2>
          <p className="lead">Hesap gerekmez. Geçit anahtarı, hesabın kendisidir.</p>
          <div className="steps">
            <div className="step">
              <h3>Sağlayıcı anahtarlarınızı yapıştırın</h3>
              <p style={{ color: "var(--muted)", fontSize: 14.5 }}>
                Sekiz sağlayıcıdan herhangi bir alt küme. Her anahtar canlı olarak doğrulanır,
                AES-256-GCM ile şifrelenir ve bir daha gösterilmez.
              </p>
            </div>
            <div className="step">
              <h3>Yedek zinciri sıralayın</h3>
              <p style={{ color: "var(--muted)", fontSize: 14.5 }}>
                Kimin önce yanıt vereceğini ve kimin arızayı yakalayacağını belirleyin.
                Hız limitini ayarlayın. Tek bir gw_live_ anahtarı alın.
              </p>
            </div>
            <div className="step">
              <h3>İki satır kod değiştirin</h3>
              <p style={{ color: "var(--muted)", fontSize: 14.5 }}>
                {/* Türkçe örnek; barındırılan TR örneği henüz ayrıca dağıtılmadığından mevcut çalışan URL kullanılıyor */}
                baseURL&apos;yi https://gatewayforai-pq8sxjetz-support-6002s-projects.vercel.app/v1 olarak ayarlayın,
                geçit anahtarınızı kullanın, modeli &quot;auto&quot; olarak belirleyin. Bitti.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <span className="kicker">sss</span>
          <h2>Yerinde sorular</h2>
          <p className="lead">API anahtarlarınızı proxy eden herkese sormanız gereken şeyler.</p>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      </main>

      <footer>
        <div className="container">
          <span className="mono">yapay<span style={{ color: "var(--accent)" }}>geçit</span> © 2026</span>
          <span>
            <Link href="/privacy">Gizlilik</Link> · <Link href="/terms">Şartlar</Link> · <a href="https://github.com/eruo005-dev/yapaygecit" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://github.com/eruo005-dev/yapaygecit/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT Lisansı</a> · <Link href="/api/health">Durum</Link> · <Link href="/start">Başla</Link> · <Link href="/manage">Yönet</Link>
          </span>
        </div>
      </footer>
    </>
  );
}
