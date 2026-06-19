# Katkıda Bulunma

GatewayforAI'ye katkıda bulunmak istemenize çok sevindik. Bu kılavuz hızlıca
başlamanız içindir.

## Geliştirme ortamı

```bash
git clone https://github.com/eruo005-dev/gatewayforai-tr.git
cd gatewayforai-tr
npm install
```

Yerel bir `.env.local` oluşturun (testler kendi `MASTER_KEY`'ini ayarlar, ancak
uygulamayı çalıştırmak için gerçek değerler gerekir):

```bash
# 64 onaltılık karakter — üretmek için: openssl rand -hex 32
MASTER_KEY=...
# console.upstash.com'dan (ücretsiz katman) Redis REST URL'i ve token'ı
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

Çalıştırın:

```bash
npm run dev      # http://localhost:3000
npm test         # birim + entegrasyon testleri (187)
npm run build    # üretim derlemesi + tip kontrolü
```

## Çalışma biçimimiz

- **Test-öncelikli (TDD).** Davranış değiştiren her değişiklik testiyle birlikte
  gelir. Önce başarısız testi yazın, sonra geçiren en küçük kodu.
- **Küçük, odaklı dosyalar.** Her dosyanın tek bir net sorumluluğu olsun. Bir dosya
  şişmeye başladıysa, muhtemelen çok iş yapıyordur.
- **Mevcut kalıpları izleyin.** `src/lib` yardımcıları saf ve test edilebilir;
  rotalar bu yardımcıların üzerinde ince bir kabuktur. Bu ayrımı koruyun.
- **Sağlayıcıdan bağımsız kalın.** Tek bir satıcıya kilitlenme eklemeyin.
- **Asla istem/yanıt içeriği günlüğe yazmayın ve sağlayıcı anahtarlarını döndürmeyin.**

## Commit ve PR

- Açıklayıcı commit mesajları yazın (örn. `feat: ...`, `fix: ...`, `docs: ...`,
  `test: ...`).
- Büyük bir değişiklik mi? Önce bir **issue** açıp yaklaşımı tartışın.
- PR açmadan önce: `npm test` ve `npm run build` yeşil olmalı; davranış değiştiyse
  belgeleri (README / API referansı) güncelleyin.
- PR şablonundaki kontrol listesini doldurun.

## Yeni sağlayıcı eklemek

Çoğu sağlayıcı OpenAI uyumludur ve `src/lib/providers/registry.ts` içine birkaç
satırla eklenir (taban URL, kimlik başlığı, varsayılan model). OpenAI uyumlu
olmayanlar (örn. Anthropic) bir çeviri katmanı gerektirir — mevcut Anthropic
çevirmenini örnek alın ve testlerle gelin.

## Davranış Kuralları

Bu proje bir [Davranış Kuralları](CODE_OF_CONDUCT.md) benimser. Nazik ve yapıcı olun.

Teşekkürler! 🙏
