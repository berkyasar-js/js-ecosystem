# JS Ecosystem — Claude Code rehberi

Jobs Studio'nun (İstanbul merkezli yaratıcı ve AI ajansı) ajans işletim sistemi. Ürün adı **JS Workspace**.
Ayrıntılı durum, altyapı ve yeniden kurulum planı: **`docs/HANDOFF.md`** — yeni bir oturuma başlarken önce onu oku.

## Dil
- Kullanıcıyla Türkçe konuş. Arayüz metinleri Türkçe (TDK imlası). Kod, değişken ve commit başlıkları İngilizce veya Türkçe olabilir; mevcut dosyanın diline uy.

## Depo düzeni
- Kök dizin: eski statik prototip (`index.html`, `portal.html` …) — **dokunma**, yalnızca `js-ecosystem` Vercel projesi için duruyor.
- `prod/` — asıl monorepo (npm workspaces, Node ≥ 20, Next.js 15 App Router, TypeScript strict, Tailwind v4):
  - `apps/web` — kullanıcı uygulaması (JS Workspace) · `apps/admin` — Ana Yönetim Paneli · `apps/rea` — REA (ters mühendislik stüdyosu) · `apps/site` — satış sitesi
  - `packages/core` (`@jscore/core`: iş kuralları, entegrasyonlar, bildirim), `contracts` (tipler, modül kataloğu, roller), `schema` (Supabase migration'ları), `agents` (Ajans Ofisi kadrosu), `ai-hub` (Claude/ChatGPT/Gemini), `office-ui` (3B ofis), `prompts`
- `.claude/agents/*.md` — Ajans Ofisi'nin 101 AI rolü. Bunlar aynı zamanda bu depoda Claude Code alt ajanı olarak yüklenir. Değiştirirsen `npm -w packages/agents run gen` çalıştır (roster.json + prompts.ts üretilir).

## Canlı adresler
- Kullanıcı uygulaması: https://os.jobsstudio.co · Yönetim paneli: https://os.jobsstudio.co/yonetim (admin uygulaması `NEXT_PUBLIC_BASE_PATH=/yonetim` ile; elle yazılan yollar `withBase()` kullanır).
- Erken erişim: `ACCESS_ALLOWLIST` doluyken yalnızca listedeki hesaplar girer (bkz. HANDOFF).

## Komutlar (`prod/` içinde)
```
npm install
npm run dev            # web  (dev:admin, dev:rea, dev:site)
npm test               # web + admin vitest
npm run typecheck      # web + admin
npm -w apps/web run build
```
Bir değişikliği "bitti" saymadan önce: ilgili uygulamanın testleri + typecheck + `next build` geçmeli.

## ⚠️ Yayın kuralı — en önemli madde
**`main` dalına her push, dört Vercel projesini doğrudan canlıya (production) yayınlar** (web, admin, rea, site). Bu yüzden:
- Yarım iş, deneme veya büyük yeniden yapılanma `main`'e gitmez: ayrı dalda çalış, PR aç (Vercel PR'lar için önizleme adresi üretir).
- Yeniden kurulum (rebuild) çalışması `rebuild/*` dallarında yürür; kullanıcı onayı olmadan `main`'e birleştirilmez.

## Veritabanı (Supabase)
- Proje ref `yogsseitjaqyhwflwinu`. Migration'lar `prod/packages/schema/supabase/migrations/0001…0021` — hepsi canlıda uygulanmış.
- Canlı veritabanına migration uygulamak, veri silmek veya RLS değiştirmek için **her seferinde kullanıcıdan açık onay al**. Yeni migration'lar idempotent yazılır (`if not exists`, `drop … if exists`).
- RLS yardımcıları `core.*` şemasında (`core.has_role`, `core.my_orgs`, `core.is_internal` …). Servis rolü anahtarı yalnızca sunucu tarafında kullanılır.

## Gizli bilgiler
- API anahtarı, OAuth sırrı, token veya şifreyi asla koda, commit'e, loga ya da sohbete yazma. Ortam değişkenleri Vercel'de; yerel geliştirme için `vercel env pull` (kullanıcı kendi hesabıyla).
- `.env*` dosyalarını commit'leme.

## Çalışma tarzı
- Önce mevcut kodu oku; paralel ikinci bir yapı kurma. Kapsamı küçük tut, istenmeyen modül ekleme — bu projenin en büyük sorunu kapsam şişmesiydi (bkz. HANDOFF).
- Simüle/demo davranışı gerçekmiş gibi raporlama: bir özellik gerçek veriyle uçtan uca denenmediyse bunu açıkça söyle.
