---
name: Hata bildirimi
about: Belgelendiği gibi çalışmayan bir şeyi bildirin
title: "[hata] "
labels: bug
---

**Ne oldu**
Hatanın net bir açıklaması.

**Beklenen davranış**
Bunun yerine ne bekliyordunuz.

**Yeniden üretim**
Adımlar ve varsa minimal bir istek. Sağlayıcı/ağ geçidi anahtarlarınızı çıkarın.

```bash
# hatayı tetikleyen curl veya SDK parçacığı (anahtarlar kaldırılmış)
```

**Ortam**
- Barındırılan örnek mi, kendi sunucunuzda mı?
- Kendi sunucunuzdaysa: Node sürümü, dağıtım hedefi (Vercel / diğer).
- İlgili sağlayıcı(lar) (openai, anthropic, groq, …):

**Ağ geçidi yanıt başlıkları** (varsa)
`x-gateway-provider`, `x-gateway-fallback-count`, `x-gateway-latency-ms`, durum kodu.

**Ek bağlam**
Yardımcı olabilecek diğer her şey.
