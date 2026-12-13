# JS Workspace — Claude Code devir ve yeniden kurulum dokümanı

_Hazırlanma: 13 Aralık 2026 · Hazırlayan: Claude (claude.ai oturumu) · Sahibi: Batuhan Berk Yaşar (Jobs Studio)_

Bu doküman, Claude Code'da çalışmaya devam edecek kişi ya da ajan içindir. Kısa kural listesi `CLAUDE.md`'de; burası **durum, altyapı ve yeniden kurulum planı**.

---

## 1. Neden yeniden kuruyoruz (dürüst teşhis)

Sistem çok şey yapıyor ama bir türlü günlük kullanıma oturmadı. Başlıca nedenler:

1. **Kapsam şişmesi.** 4 uygulama (web, admin, rea, site), 38 modül, 21 migration ve 6 entegrasyon (Trello, HubSpot, Google Workspace, Resend, Anthropic, AI Gateway) kısa sürede üst üste eklendi. Her istek yeni bir modül olarak geldi, hiçbiri gerçek kullanımla oturtulmadı.
2. **Uçtan uca doğrulama eksik.** Birçok ekran demo modunda ya da tek bir deneme isteğiyle denendi. Ekibin gerçek bir haftalık iş akışı bu sistemde hiç baştan sona yürütülmedi.
3. **Yarı gerçek modüller.** Bazı modüllerin arayüzü var ama arkadaki gerçek iş yok. Örnekler: JS Media'nın dosya depolaması (MinIO/S3 kurulmadı), JS Transfer'in dosya akışı, JS Present editörü, faturalama, Kolay İK aktarımı, Dijital İkizler.
4. **Karmaşıklık.** Gruplu menü ve kurulum sihirbazı eklenmesine rağmen kullanıcı için çok fazla seçenek var.

**Karar:** Altyapı korunacak (aşağıda 2. bölüm). Uygulama, **panel içerikleri (modüller) tek tek seçilerek** yeniden kurulacak. Seçilmeyen modül yeni sisteme girmeyecek.

---

## 2. Korunacak canlı altyapı (çalışıyor)

| Bileşen | Ayrıntı |
|---|---|
| GitHub | `berkyasar-js/js-ecosystem`, dal `main` |
| Vercel ekibi | JS Coding — `team_qIiYAFjoZzibcmoW9dgECGX7` |
| Kullanıcı uygulaması | `js-ecosystem-app` (`prj_ZzukV7tOHEIXDzVPR1VzBO1hvJpV`), kök `prod/apps/web` → **https://os.jobsstudio.co** (eski: js-ecosystem-app.vercel.app) |
| Yönetim paneli | `js-ecosystem-admin` (`prj_vKh2NMiGE7zdVrbtCcOdrRAlKWHB`), kök `prod/apps/admin`, `NEXT_PUBLIC_BASE_PATH=/yonetim` → **https://os.jobsstudio.co/yonetim** (web uygulaması bu yolu panele yönlendirir; panelin kendi adresi js-ecosystem-admin.vercel.app/yonetim) |
| REA stüdyosu | `js-rea-studio` (`prj_zty3CZVIJeIsrn3PpJKj9xiaGjaO`), kök `prod/apps/rea` → https://js-rea-studio.vercel.app |
| Satış sitesi | `js-workspace-site`, kök `prod/apps/site` → https://js-workspace-site.vercel.app |
| Eski prototip | `js-ecosystem` (`prj_ytveDvl74H4RWqFofUtouDDyhYZ4`), depo kökündeki statik dosyalar → https://js-ecosystem.vercel.app |
| Veritabanı | Supabase, ref `yogsseitjaqyhwflwinu`; migration 0001–0021 uygulanmış; RLS `core.*` yardımcılarıyla; Realtime açık; özel access token hook |
| Google Workspace | GCP projesi `js-ecosystem`; OAuth istemcisi "JS Workspace (Gmail + Takvim)" (Internal); Gmail API + Calendar API açık. Bağlı posta kutusu: **info@jobsstudio.co** (bildirim gönderimi + Gmail → CRM gelen kutusu). |
| E-posta | Birincil: Gmail API (info@). Yedek: Resend (`bildirim.jobsstudio.co` alan adı eklendi, **DNS kayıtları girilmedi**). |
| AI | Claude: `ANTHROPIC_API_KEY`. ChatGPT ve Gemini: Vercel AI Gateway üzerinden OIDC ile (anahtarsız; ücret Vercel ekibine). |
| Trello | Bağlı, iki yönlü senkron + saatlik uzlaştırma (Jobs Studio panoları). |
| HubSpot | Kod hazır, **bağlı değil** (kullanıcı Google'ı tercih etti). |
| Zamanlanmış işler (web) | `/api/events/dispatch` 5 dk · `/api/jobs/notify` 5 dk · `/api/integrations/trello/reconcile` saatlik · `/api/integrations/hubspot/reconcile` saatlik · `/api/integrations/google/gmail-sync` 10 dk |

**Ortam değişkeni adları** (değerler yalnızca Vercel'de; asla depoya yazılmaz):
- web: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_MODE=supabase`, `APP_URL`, `NEXT_PUBLIC_ADMIN_URL`, `ANTHROPIC_API_KEY`, `JSCORE_WEBHOOK_SECRET`, `CRON_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `INTEGRATIONS_ENC_KEY`; isteğe bağlı `OPENAI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, `AI_GATEWAY_API_KEY`, `AI_HUB_GATEWAY`, `AI_HUB_OPENAI_MODEL`, `AI_HUB_GEMINI_MODEL`.
- admin: Supabase üçlüsü, `NEXT_PUBLIC_APP_MODE`, `NEXT_PUBLIC_APP_URL`, `APP_URL`, `ADMIN_URL`, `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `INTEGRATIONS_ENC_KEY`.
- rea / site: Vercel proje ayarlarına bak.
- `INTEGRATIONS_ENC_KEY` web ve admin'de **aynı** olmalı (entegrasyon token'ları bu anahtarla AES-GCM şifreli saklanıyor); değiştirilirse bağlı entegrasyonlar yeniden bağlanmalı.

---

### Alan adı ve erken erişim (13 Aralık 2026)
- `os.jobsstudio.co`: DNS Hostinger'da (CNAME `os` → Vercel). Panel aynı alan adında `/yonetim` altında; tek oturum iki tarafta geçerli.
- **Erken erişim:** `ACCESS_ALLOWLIST` (web + admin) yalnızca `batuhan.yasar@jobsstudio.co` ve `info@jobsstudio.co`. Listede olmayan oturum `/erisim-yok` sayfasına düşer. Bu koruma arayüz/panel düzeyindedir; veri düzeyinde (RLS) üyelikler ayrıca askıya alınmadıkça açıktır. Ekibe açmak için değişkeni iki projede de silip yeniden yayınlayın.
- Supabase Auth Site URL / Redirect URLs ve Google OAuth yönlendirme adresleri yeni alan adına göre güncellenmeli (bkz. açık işler).

## 3. Yeniden kullanılabilir kod (yeni sisteme taşınmaya değer)

| Parça | Yer | Not |
|---|---|---|
| Kimlik, organizasyon, roller, RLS | `packages/schema` (0001–0006), `packages/contracts/src/roles.ts` | 14 rol, org ağacı, modül erişim matrisi. Sağlam temel. |
| Yetki, delege, onay motoru | `packages/core/src/permissions.ts`, `delegations.ts`, `approvals/*` | Migration 0018. |
| Bildirim altyapısı | `packages/core/src/notify/*` | Uygulama içi + e-posta + özetler + abonelikten çıkma; Gmail/Resend sağlayıcıları. |
| Entegrasyonlar | `packages/core/src/integrations/*` | Trello (iki yönlü), Google (Gmail gönderim/okuma, Takvim), HubSpot. |
| AI | `packages/ai-hub`, `packages/agents` | Çok modelli sohbet + maliyet/kota kapıları; Ajans Ofisi 101 rol (Türkiye uyarlamalı). |
| Tasarım dili | `apps/web` "Atelier" kiti (token'lar, ikon seti, açık tema) | Yeni kabukta yeniden kullanılabilir. |

---

## 4. Modül envanteri — seçim listesi

Kullanıcı bu listeden modülleri **tek tek** seçecek. "Durum" sütunu kod incelemesine dayanır; çoğu modül gerçek veriyle uçtan uca denenmemiştir.

Durum anahtarı: **Çalışıyor** = canlıda gerçek veriyle kullanıldı/denendi · **Kısmi** = arayüz ve veri modeli var, gerçek kullanımla oturmadı · **Arayüz** = ekran var, arkadaki iş (depolama, harici servis) yok.

| ☐ | Modül (id) | Grup | Ne yapar | Durum |
|---|---|---|---|---|
| ☐ | Ana Sayfa (`overview`) | Ana | Bugünün planı, senden bekleyenler, ekip nabzı | Kısmi |
| ☐ | Gelen Kutusu (`inbox`) | Ana | Bildirim/onay/anma kuyruğu + Gmail e-posta sekmesi | Çalışıyor (e-posta sekmesi canlı Gmail verisiyle) |
| ☐ | Benim İşlerim (`mywork`) | Ana | Görevlerim, zaman girişi, odak modu | Kısmi |
| ☐ | Mesajlar (`messages`) | Ana | Kanallar ve proje konuşmaları | Kısmi |
| ☐ | Ajanda (`agenda`) | Ana | Gün/hafta görünümü, Google Takvim | Kısmi |
| ☐ | Duyurular (`announcements`) | Ana | Ekip duyuruları, okundu onayı, anket | Kısmi |
| ☐ | JS CRM (`crm`) | İş | Hesaplar, markalar, kişiler, lead, teklif | Kısmi |
| ☐ | Projeler (`projects`) | İş | Proje şablonları, kilometre taşları | Kısmi |
| ☐ | Görevler (`tasks`) | İş | Kanban, etiket, yorum, SLA; Trello senkronu | Çalışıyor (Trello ile) |
| ☐ | Talepler (`requests`) | İş | İş talebi triyajı, göreve dönüştürme | Kısmi |
| ☐ | JS Flow (`flow`) | İş | Aşama planı, darboğazlar | Kısmi |
| ☐ | JS Resources (`resources`) | İş | Kapasite, izin, beceri, ekipman | Kısmi |
| ☐ | JS Finance (`finance`) | İş | Teklif, bütçe, gider, fatura, marj | Kısmi |
| ☐ | JS Studio (`studio`) | Kreatif | Brand Memory, brief, AI konsept | Kısmi |
| ☐ | JS Social (`social`) | Kreatif | Marka × ay içerik takvimi | Kısmi |
| ☐ | JS Media (`media`) | Kreatif | Dosya/video arşivi | Arayüz (depolama yok) |
| ☐ | JS Review (`review`) | Kreatif | Zaman kodlu yorum, revize turu | Kısmi |
| ☐ | JS Transfer (`transfer`) | Kreatif | Süreli paylaşım linki | Arayüz (dosya akışı yok) |
| ☐ | JS Present (`present`) | Kreatif | Teklif/sunum/rapor şablonları | Arayüz (editör yok) |
| ☐ | JS Marketing (`marketing`) | Kreatif | Segment, mailing, bülten | Kısmi |
| ☐ | JS Events (`events`) | Kreatif | Etkinlik run-of-show, LCV | Kısmi |
| ☐ | JS People (`people`) | Ekip | Personel kartı, izin, onboarding | Kısmi (ekip + hiyerarşi verisi yüklü) |
| ☐ | İş yükü (`workload`) | Ekip | Kişi başına haftalık kapasite | Kısmi |
| ☐ | JS Hire (`hire`) | Ekip | Pozisyon, aday kanbanı | Kısmi |
| ☐ | Müşteri Portalı (`portal`) | Ekip | Müşteri gözünden işler ve onaylar | Kısmi |
| ☐ | Yönetim Kurulu (`board`) | Zekâ | Ajan kurulu, Kurul Sohbeti (Claude) | Çalışıyor (Claude ile) |
| ☐ | AI Çalışma Alanı (`aihub`) | Zekâ | Claude + ChatGPT + Gemini | Çalışıyor |
| ☐ | Ajans Ofisi (`agency`) | Zekâ | 101 AI rol, 3B ofis, görevlendirme | Çalışıyor |
| ☐ | Dijital İkizler (`twins`) | Zekâ | Kişi/rol ikizleri | Arayüz |
| ☐ | JS Insights (`insights`) | Zekâ | Huni, kapasite, marj analizi | Kısmi |
| ☐ | Panolar (`dashboards`) | Zekâ | Grafik panoları | Kısmi |
| ☐ | Otomasyonlar (`automations`) | Yönetim | Olay akışı, ajan çalıştırma, maliyet tavanı | Kısmi |
| ☐ | Bağlantılar (`integrations`) | Yönetim | Entegrasyon, MCP, API, webhook | Çalışıyor (Trello, Google) |
| ☐ | Onay Merkezi (`approvals`) | Yönetim | Çok adımlı onaylar | Kısmi |
| ☐ | Admin (`admin`) | Yönetim | Erişim, güvenlik, veri | Kısmi (asıl yönetim `apps/admin`'de) |
| ☐ | Ürünler & Paketler (`marketplace`) | Yönetim | Paket, feature flag | Kısmi |
| ☐ | Profilim (`profile`) | Yönetim | Bildirim tercihleri, Google bağlantısı | Kısmi |
| ☐ | Uygulamalar (`apps`) | Gizli | Tüm modüller tek ekranda | Kısmi |

Ayrı uygulamalar da aynı şekilde karar bekliyor: **Ana Yönetim Paneli** (`apps/admin`), **REA** (`apps/rea`, çalışıyor), **Satış sitesi** (`apps/site`, yayında).

---

## 5. Yeniden kurulum yöntemi: modül modül

**Önerilen yapı:** `rebuild/workspace` dalında, mevcut paketleri (`core`, `contracts`, `schema`, `agents`, `ai-hub`) kullanan **yeni ve boş bir uygulama kabuğu** kurulur (örn. `prod/apps/workspace`). Eski `apps/web` canlıda çalışmaya devam eder. Yeni uygulama hazır olunca alan adı ona geçirilir. Bu yolla canlı sistem hiç bozulmaz.

_Alternatif:_ `apps/web`'i yerinde sadeleştirmek (seçilmeyen modülleri silmek). Daha hızlı ama canlıyı doğrudan etkiler. Karar ilk oturumda kullanıcıyla verilir.

**Adım 0 — Kabuk.** Giriş, organizasyon, roller, boş menü, tasarım dili, bildirim zili. Önizlemede kullanıcı onayı.

**Her modül için tekrarlanan döngü:**
1. Kullanıcı listeden **bir** modül seçer.
2. Claude Code eski kodu, veri modelini (migration'lar) ve entegrasyonları inceler; neyin gerçek, neyin yarım olduğunu raporlar.
3. **Kısa şartname** yazar ve onay alır: amaç (tek cümle), kim kullanır (roller), ekranlar, veri (tablolar; yeni migration gerekiyorsa açıkça), entegrasyonlar, kabul kriterleri ("şu kişi şu işi baştan sona yapabilir").
4. Yapar; test + typecheck + build.
5. PR önizleme adresinde kullanıcı **gerçek bir işle** dener.
6. Kullanıcı onaylarsa modül "bitti" sayılır, sıradaki seçilir. Onaylamazsa düzeltilir. Yarım modülle yeni modüle geçilmez.

**Kurallar:** Bir seferde tek modül. Şartnamede olmayan özellik eklenmez. Canlı veritabanında değişiklik (migration) her seferinde ayrıca onaylanır.

---

## 6. Açık işler ve bilinen sorunlar

- Resend alan adı DNS kayıtları girilmedi (Gmail birincil olduğu için acil değil).
- Bildirim gönderen adres info@; hello@ istenirse hello@ hesabıyla yeniden bağlanmalı.
- OpenAI/Gemini maliyetleri Vercel faturasına yazılıyor; kendi anahtarlarınız eklenirse otomatik doğrudan kullanıma geçer.
- Google OAuth istemcisinde tek bir etkin sır var; eskisi yenilendiğinde iki projede de güncellenmeli.
- Ajans Ofisi rolleri yalnızca metin üretir (araç erişimi yok); mevzuat bilgileri genel çerçevedir, hukuki görüş değildir.
- Eski Vercel projeleri (`*-old`) duruyor; silinmesi kullanıcı onayına bağlı.

---

## 7. Claude Code'da başlangıç

1. Depoyu aç: Claude Code'u `berkyasar-js/js-ecosystem` deposunda başlat (yerelde `git clone` + depo kökünde `claude`, ya da web'de bu depoyu seçerek).
2. İlk mesaj olarak aşağıdaki metni gönder:

```
Bu depoda JS Workspace'i yeniden kuracağız. Önce CLAUDE.md ve docs/HANDOFF.md'yi oku.
Henüz kod yazma. Plan modunda:
1) Altyapının (Vercel, Supabase, entegrasyonlar) gerçekten HANDOFF'ta yazdığı gibi olduğunu doğrula ve farkları raporla.
2) Yeniden kurulumun yapısını öner: yeni apps/workspace kabuğu mu, apps/web'i sadeleştirmek mi? Artıları/eksileriyle.
3) "Adım 0 — Kabuk" için kısa şartname hazırla.
Sonra bana modül envanterinden ilk seçeceğim modülü sor. Her modülü tek tek, şartname → onay → yapım → önizleme → onay döngüsüyle kuracağız. main'e push etme; rebuild/* dalında çalış.
```

3. Modül seçimlerini 4. bölümdeki listeden tek tek yap. Her modül bittiğinde bu dosyadaki kutuyu işaretleyip durumu güncelletebilirsin.
