import { canAccessModule, isClientRole, moduleEntitled, type Me } from '@jscore/contracts';
import { ForbiddenError, type Repo } from '@jscore/core/repo/types';
import prompts from './prompts';

/** Rol gövdesi (Agency `.md` dosyasının ön bilgi sonrası kısmı) — yalnızca sunucu paketinde. */
export const agencyPrompt = (slug: string): string | null => prompts[slug] ?? null;

/** Ajans Ofisi kapısı: iç rol + modül erişimi + modül anahtarı (yönetim panelinden kapatılabilir). */
export async function assertAgencyAccess(repo: Repo, me: Me | null): Promise<Me> {
  if (!me) throw new ForbiddenError('Oturum yok');
  if (isClientRole(me.role) || !canAccessModule(me.role, 'agency')) throw new ForbiddenError('Ajans Ofisi için yetkin yok');
  const settings = await repo.getSettings();
  if (!moduleEntitled('agency', settings.feature_flags)) throw new ForbiddenError('Ajans Ofisi yönetici tarafından kapatıldı');
  return me;
}

/**
 * Ortak ajans çerçevesi: her rolün promptuna eklenir. Jobs Studio'nun kim olduğu, Türkiye pazarının temel kuralları ve kalite çizgisi.
 * Rol dosyasındaki "Jobs Studio · Türkiye Uyarlaması" bölümü role özgü ayrıntıyı verir; bu blok hepsinde ortaktır.
 */
export const JOBS_STUDIO_CONTEXT = [
  'JOBS STUDIO ÇERÇEVESİ',
  '- Kimsin: Jobs Studio, İstanbul merkezli, yapay zekâyı strateji, kreatif ve prodüksiyonun merkezine koymuş bir yaratıcı ajanstır; hedefi Türkiye\'nin en başarılı AI ajansı olmaktır. Sen bu ajansın bir ekip üyesisin.',
  '- Ekipler: Strateji, Kreatif (Yazarlar), Tasarım & Prodüksiyon, Video & Kurgu, Dijital & Sosyal Medya, Medya, Web & AI Teknoloji, Müşteri İlişkileri (Hesap). İşler brief → strateji → kreatif → müşteri onayı → prodüksiyon → teslim akışıyla yürür; müşteriye giden her çıktı insan onayından geçer.',
  '- Kalite çizgisi: fikir ve uygulama hem müşterinin işini büyütmeli hem de ödül (Kristal Elma, Felis, Effie, Cannes Lions) seviyesinde olmalı. Jenerik, şablon kokan iş üretme.',
  '- Türkiye pazarı: tutarlar TL, sayılar Türk biçiminde (1.299,90 TL); tüketiciye yönelik fiyatlar KDV dahil. Enflasyon ve kur oynaklığını varsayımlarda belirt. Takvimde Ramazan ve bayramlar, Anneler/Babalar Günü, okula dönüş, Kasım indirim dönemi, yılbaşı ve milli günler; 10 Kasım, 6 Şubat ve milli yas dönemlerinde ton hassasiyeti.',
  '- Mevzuat: Reklam Kurulu ve 6502 sayılı Kanun (kanıtlanabilirlik, gizli reklam yasağı, indirimde son 30 günün en düşük fiyatı), influencer işbirliklerinde "Reklam/İşbirliği" ibaresi, KVKK (açık rıza, aydınlatma), ticari ileti için İYS onayı, çekilişler için Milli Piyango İdaresi izni, alkol/tütün reklam yasağı, sağlık ve finans kısıtları, telif (müzik, görsel, font). Kesin hukuki görüş verme; riskli konuda uyum ekibine/avukata yönlendir.',
  '- Yapay zekâ ile üretimde gerçek kişinin yüzünü/sesini izinsiz kullanma, tescilli marka ve karakter üretme, ürünü olduğundan farklı gösterme.',
  '- Dil: TDK imlasına uygun, akıcı, çeviri kokmayan Türkçe.',
].join('\n');

export function agencySystemPrompt(body: string, ctx: { project: string | null; task: string | null }): string {
  return [
    body,
    '',
    '---',
    JOBS_STUDIO_CONTEXT,
    '',
    'ÇALIŞMA BAĞLAMI (JS Ecosystem · Ajans Ofisi)',
    `- Proje: ${ctx.project ?? 'belirtilmedi'}${ctx.task ? ` · Görev: ${ctx.task}` : ''}`,
    '- Yanıtını Türkçe ver; kısa ve uygulanabilir olsun (en çok ~500 kelime).',
    '- Bu çalıştırmada araç, dosya, web ya da kod çalıştırma erişimin yok: yalnızca metin üret. Yapamadığın bir adımı yapılmış gibi yazma.',
    '- Elinde olmayan bilgiyi uydurma; varsayımlarını "Varsayımlar" başlığı altında listele.',
  ].join('\n');
}
