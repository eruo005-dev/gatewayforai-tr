# GatewayforAI

**Tek uç nokta. Sekiz sağlayıcı. Dahili yük devretme. — ücretsiz, açık kaynak, kendi sunucunuzda barındırabileceğiniz bir LLM ağ geçidi.**

[![MIT Lisansı](https://img.shields.io/badge/lisans-MIT-blue.svg)](LICENSE)
[![CI](https://github.com/eruo005-dev/gatewayforai-tr/actions/workflows/ci.yml/badge.svg)](https://github.com/eruo005-dev/gatewayforai-tr/actions/workflows/ci.yml)
[![testler](https://img.shields.io/badge/testler-187%20ge%C3%A7iyor-brightgreen.svg)](#geliştirme)
[![PR'ler memnuniyetle](https://img.shields.io/badge/PR-memnuniyetle%20kabul-brightgreen.svg)](CONTRIBUTING.md)
[![Next.js ile yapıldı](https://img.shields.io/badge/yap%C4%B1ld%C4%B1-Next.js-black.svg)](https://nextjs.org)

> 🇬🇧 English README: [gatewayforai-com](https://github.com/eruo005-dev/gatewayforai-com)

GatewayforAI; sekiz farklı LLM sağlayıcısının önünde duran, hem **OpenAI** hem de
**Anthropic** uyumlu **tek bir uç noktadır**. Mevcut SDK'nızı bu ağ geçidine
yönlendirir, model olarak `"auto"` gönderirsiniz; ağ geçidi hız sınırlarında, 5xx
hatalarında ve zaman aşımlarında yedek zincirini sırayla dener — yani bir
sağlayıcının kötü bir gün geçirmesi uygulamanızı çökertmez. Kendi sağlayıcı
anahtarlarınızı getirirsiniz (BYOK); bize ödenecek bir şey, sayacımıza takılan bir
şey yoktur.

## Neden?

- **BYOK — bize hiç ödeme yapmazsınız.** Sağlayıcı anahtarlarınız sunucuda şifreli
  saklanır (AES-256-GCM); faturalandırma ilişkisi, komisyon ya da bizim tarafımızda
  kullanım ölçümü yoktur.
- **Bedavaya dayanıklılık.** Otomatik yük devretme, ilk-token akış yük devretmesi,
  bozulan sağlayıcılar için devre kesici (circuit breaker) ve anahtar başına RPM/TPM
  hız sınırları.
- **Her iki ekosisteme de tak-çalıştır.** Hem OpenAI uyumlu (`/v1/chat/completions`)
  hem de Anthropic-yerel (`/v1/messages`) — istediğiniz SDK'yı yönlendirin, kod
  değişikliği gerekmez.
- **Tek tıkla kendi sunucunuza kurun veya ücretsiz barındırılan örneği kullanın.**
  Dakikalar içinde Vercel'e kendi örneğinizi dağıtın ya da aşağıdaki herkese açık
  örneği kullanın.
- **MIT lisanslı.** Fork'layın, gömün, ürünleştirin.

## Hızlı Başlangıç (barındırılan)

Barındırılan örnek ücretsiz ve herkese açıktır. OpenAI SDK'nızdaki `baseURL`'i
değiştirin ve OpenAI anahtarınızın yerine bir ağ geçidi anahtarı (`gw_live_…`)
kullanın:

```js
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: "gw_live_...",                                                  // ağ geçidi anahtarınız
  baseURL: "https://gatewayforai-pq8sxjetz-support-6002s-projects.vercel.app/v1",
});

const res = await openai.chat.completions.create({
  model: "auto",                          // veya "openai/gpt-4o", "anthropic/claude-sonnet-4-6", …
  messages: [{ role: "user", content: "Merhaba" }],
});
```

> Özel alan adı **gatewayforai.com** için DNS henüz bekleniyor; şimdilik yukarıdaki
> Vercel adresini kullanın.

Bir yapılandırma oluşturup (`gw_live_…` anahtarınızı alarak)
[`/start`](https://gatewayforai-pq8sxjetz-support-6002s-projects.vercel.app/start)
sayfasından ya da curl ile başlayabilirsiniz:

```bash
curl -X POST https://gatewayforai-pq8sxjetz-support-6002s-projects.vercel.app/api/config \
  -H "content-type: application/json" \
  -d '{"providers":{"openai":"sk-...","anthropic":"sk-ant-..."}}'
# → gw_live_... anahtarınızı YALNIZCA BİR KEZ döndürür. Saklayın; yalnızca SHA-256 özeti tutulur.
```

## Kendi Sunucunuza Kurun (tek tıkla)

[![Vercel ile Dağıt](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Feruo005-dev%2Fgatewayforai-tr&env=MASTER_KEY,UPSTASH_REDIS_REST_URL,UPSTASH_REDIS_REST_TOKEN&envDescription=MASTER_KEY%2064%20onaltılık%20karakterdir%20(openssl%20rand%20-hex%2032)%3B%20Upstash%20bilgileri%20console.upstash.com%27dan&project-name=gatewayforai&repository-name=gatewayforai-tr)

### Elle kurulum

```bash
git clone https://github.com/eruo005-dev/gatewayforai-tr.git
cd gatewayforai-tr
npm install
```

`.env.local` dosyasını oluşturun:

```bash
# 64 onaltılık karakter — şununla üretin: openssl rand -hex 32
MASTER_KEY=...
# console.upstash.com'daki Redis veritabanınızın REST API bölümünden (ücretsiz katman).
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

Ardından:

```bash
npm run dev          # http://localhost:3000
```

Yukarıdaki düğmeyle veya `vercel --prod` ile Vercel'e dağıtın. Hem
`UPSTASH_REDIS_REST_*` adları hem de (Vercel Upstash entegrasyonunun eklediği)
`KV_REST_API_*` adları desteklenir — elinizdeki çifti ayarlayın.

## Özellikler

- **8 sağlayıcı** — OpenAI, Anthropic, Google Gemini, Groq, Mistral, Together,
  DeepSeek, OpenRouter.
- **Çift API lehçesi** — OpenAI `/v1/chat/completions` ve Anthropic-yerel
  `/v1/messages`; ikisi de tüm sağlayıcılar arasında yönlendirir.
- **Yük devretme + ilk-token devretmesi** — `"auto"` zinciri 429/5xx/zaman aşımında
  dener ve bir sağlayıcı boş gövde akıttığında bile devreder.
- **Devre kesici** — bozulan sağlayıcılar toparlanana kadar atlanır.
- **RPM/TPM hız sınırları** — anahtar başına dakikalık istek ve token kovaları.
- **Alt anahtarlar** — kendi limitleriyle iptal edilebilir `gw_sub_…` ekip anahtarları.
- **İsteğe bağlı yanıt önbelleği** — bir TTL başlığıyla aynı (akışsız) çağrıları önbelleğe alın.
- **Maliyet tahmini** — fiyatlı, akışsız yanıtlarda `x-gateway-cost-estimate-usd`.
- **Maliyet/gecikme yönlendirmesi** — `"auto"` zincirini `cheapest` veya `fastest` ile yeniden sırala.
- **Gömme (embeddings)** — `/v1/embeddings`'i Anthropic dışı herhangi bir sağlayıcıya yönlendirir.
- **Her yerde araç çağırma** — OpenAI tarzı araçlar tüm sağlayıcılara çevrilir
  (Anthropic ve akış dahil).
- **Sıfır istem günlüğü** — istemler ve yanıtlar asla saklanmaz.

Her uç nokta ve başlık için [API referansına](#api-referansı) bakın.

## API referansı

- `POST /v1/chat/completions` — OpenAI uyumlu, `Authorization: Bearer gw_live_...`,
  model `"sağlayıcı/model"` ya da `"auto"` (429/5xx/zaman aşımında yedek zincirini dener).
  Yanıt başlıkları: `x-gateway-provider`, `x-gateway-fallback-count`, `x-gateway-latency-ms`.
  - **Önbellek (isteğe bağlı):** akışsız isteklerde `x-gateway-cache: <saniye>` (1–86400)
    başlığını ayarlayın. İsabet `x-gateway-cache: hit`, ıskalama `x-gateway-cache: miss`
    döndürür ve yanıtı sonraki aynı çağrılar için saklar.
  - **Maliyet tahmini:** model fiyat tablosundaysa, ıskalanan (akışsız) yanıtlarda
    `x-gateway-cost-estimate-usd` başlığı ayarlanır. Akış yanıtları kullanım verisi
    taşımadığından maliyet tahmini içermez.
  - **Maliyet/gecikme yönlendirmesi:** `model` `"auto"` iken `x-gateway-route: cheapest`
    veya `x-gateway-route: fastest` başlığıyla yedek zincirini ilk denemeden önce yeniden
    sıralayın. `cheapest` toplam token maliyetine göre (fiyatı bilinmeyenler sona),
    `fastest` statik sağlayıcı gecikme sırasına göre (groq → gemini → openai → …) sıralar.
    Çözülen strateji `x-gateway-route` yanıt başlığında geri yansıtılır.
  - **Anthropic istem-önbelleği:** Anthropic'e yönlendirirken `cache_control`, kullanıcı ve
    sistem mesajı içerik bloklarında olduğu gibi korunarak geçer.
  - **Araç/fonksiyon çağırma:** OpenAI tarzı `tools`, `tool_choice`, asistan `tool_calls` ve
    `role:"tool"` sonuçları **tüm** sağlayıcılarda (Anthropic dahil) çalışır — ağ geçidi
    araç çağırma protokolünü her iki yönde de çevirir (akış dahil:
    `chat.completion.chunk` çerçevelerinde `tool_calls` delta'ları).
  - **İlk-token akış devretmesi:** `"auto"`/çok-sağlayıcılı zincirlerde yük devretme ilk
    token'dan önce tetiklenir — isteği kabul edip hiç çıktı üretmeyen (200 +
    `text/event-stream`, ardından ölü gövde) bir sağlayıcı otomatik olarak devreder.
    Çıktı başladıktan sonra akış taahhüt edilir ve aktarılır; akışın ortasında ölen bir
    bağlantı yeniden denenmez.
- `POST /v1/messages` — **Anthropic-yerel uç nokta.** Anthropic SDK'sını ağ geçidine
  yönlendirin ve Anthropic Messages biçiminde 8 sağlayıcının tümü arasında yönlendirin.
  Kimlik doğrulama `x-api-key` (önce bakılır) **veya** `Authorization: Bearer` ile — ikisi
  de `gw_live_…` anahtarınızı alır. Model adresleme ağ geçidinin kendi biçimidir:
  `"sağlayıcı/model"` (örn. `"openai/gpt-4o"`) ya da `"auto"`. `tools`, `tool_choice` ve
  akış (`stream: true`, Anthropic SSE olaylarına geri çevrilir) desteklenir. Sohbet
  rotasıyla aynı `x-gateway-*` yanıt başlıkları ve `x-gateway-route` istek başlığı geçerlidir.
  Tüm hatalar Anthropic hata biçimini kullanır (`{"type":"error","error":{…}}`). **Bu rotada
  henüz yanıt önbelleği yok** — `x-gateway-cache` başlığı v1'de buraya bağlı değildir.

  ```js
  import Anthropic from "@anthropic-ai/sdk";
  const anthropic = new Anthropic({
    apiKey: "gw_live_...",            // ağ geçidi anahtarınız (x-api-key olarak gönderilir)
    baseURL: "https://gatewayforai.com",
  });
  await anthropic.messages.create({
    model: "auto",                    // veya "anthropic/claude-sonnet-4-6", "openai/gpt-4o", …
    max_tokens: 1024,
    messages: [{ role: "user", content: "Merhaba" }],
  });
  ```
- `GET /v1/models` — yapılandırılmış sağlayıcılardan gelen modellerin birleşimi.
- `POST /v1/embeddings` — gömme isteklerini Anthropic dışı herhangi bir sağlayıcıya
  yönlendirir. Açık `sağlayıcı/model` gerektirir (örn. `openai/text-embedding-3-small`);
  `"auto"` yoktur. Yanıt `x-gateway-provider` başlığıyla aktarılır.
- `POST/GET/PATCH/DELETE /api/config`, `POST /api/config/rotate` — yapılandırma yönetimi
  (oluşturma ağ geçidi anahtarını bir kez döndürür; yalnızca SHA-256 özeti saklanır).
- `POST /api/validate-key` — canlı sağlayıcı anahtarı kontrolü.
- `POST/GET/DELETE /api/config/subkeys` — ekip alt anahtarı yönetimi (yalnızca Bearer ana
  anahtar; `gw_sub_` anahtarları yönetim rotalarında 403 alır). Alt anahtarlar (`gw_sub_…`)
  ana yapılandırmanın sağlayıcıları ve yedek zinciri üzerinden gider ama kendi isteğe bağlı
  rpm/tpm üst sınırlarını ve kendi hız kovalarını taşır — kullanım sayaçları, devre kesici
  durumu ve yanıt önbelleği ana düzeyde paylaşılır. Alt anahtarlar tek tek iptal edilebilir
  (8 karakterlik `id` ön ekiyle DELETE). Yapılandırma başına en fazla 20 alt anahtar.

## Mimari

Tek bir Next.js 15 (App Router, TypeScript) uygulaması. App Router rotaları → `src/lib`
(crypto / config-store / gateway / providers / …) → Upstash Redis. Tek veri deposu
Redis'tir; sağlayıcı anahtarları `MASTER_KEY` altında AES-256-GCM ile şifrelenir, ağ
geçidi anahtarları yalnızca SHA-256 özeti olarak saklanır. İstem/yanıt gövdeleri asla
saklanmaz. `src/lib` çekirdeği tamamen birim testleriyle, HTTP rotaları entegrasyon
testleriyle kaplıdır (toplam 187 test).

## Geliştirme

```bash
npm install
npm test          # 187 test
npm run build
```

Proje test-öncelikli (TDD) geliştirilmiştir; yeni davranışlar testleriyle birlikte gelir.

## Katkı

Katkılar memnuniyetle karşılanır — bkz. [CONTRIBUTING.md](CONTRIBUTING.md). Büyük
değişiklikler için önce bir issue açın. Tüm PR'lerde testler yeşil olmalıdır.

## Güvenlik

Bir güvenlik açığı bulursanız [SECURITY.md](SECURITY.md) içindeki sorumlu açıklama
sürecini izleyin. Lütfen herkese açık bir issue açmayın.

## Davranış Kuralları

Bu proje bir [Davranış Kuralları](CODE_OF_CONDUCT.md) benimser. Nazik ve yapıcı olun.

## Lisans

MIT — bkz. [LICENSE](LICENSE). İstediğiniz gibi kullanın, fork'layın, barındırın,
ürünleştirin.

## Sağlayıcılar

OpenAI · Anthropic · Google Gemini · Groq · Mistral · Together · DeepSeek · OpenRouter
