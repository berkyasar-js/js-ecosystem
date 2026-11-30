/**
 * Ajan tiplemeleri: önceden tasarlanmış 12 karakter. Her çalıştırmada rol bir tiplemeyle temsil edilir
 * (varsayılan: rolün bölümüne göre otomatik; görevlendirirken elle seçilebilir, `agent_runs.input.persona`).
 * Portreler yapay zekâ ile üretilmiş KURGUSAL kişilerdir; gerçek kişileri temsil etmez.
 * Görseller: apps/web/public/agency/personas/<id>.webp (512×512).
 */
export interface AgentPersona {
  id: string;
  /** Karakter adı (kurgusal). */
  name: string;
  /** Tipleme unvanı. */
  title: string;
  /** Kısa karakter tarifi. */
  blurb: string;
  /** Bu tiplemenin varsayılan temsil ettiği bölümler. */
  divisions: string[];
  image: string;
}
const P = (id: string, name: string, title: string, blurb: string, divisions: string[]): AgentPersona =>
  ({ id, name, title, blurb, divisions, image: `/agency/personas/${id}.webp` });

export const PERSONAS: AgentPersona[] = [
  P('architect', 'Deniz', 'Web & AI Teknoloji Mimarı', 'Sakin, sistemli; önce yapıyı kurar, sonra kodu yazar.', ['teknoloji']),
  P('security', 'Leyla', 'Hukuk & Mevzuat Uzmanı', 'Tetikte ve ölçülü; her iddiayı ve her izni şüpheyle okur.', ['uyum']),
  P('creative', 'Selin', 'Kreatif Direktör', 'Sıcak ve meraklı; fikri kelimeye ve hikâyeye çevirir.', ['kreatif']),
  P('marketing', 'Mina', 'Dijital Pazarlama Stratejisti', 'Enerjik; hedef kitleyi, platformu ve gündemi birlikte düşünür.', ['dijital', 'arama']),
  P('media', 'Kaan', 'Medya & E-Ticaret Uzmanı', 'Hızlı ve sayılarla konuşur; bütçeyi satışa bağlar.', ['medya', 'eticaret']),
  P('sales', 'Baran', 'Müşteri İlişkileri Direktörü', 'İkna edici ve güler yüzlü; ihtiyacı dinleyerek ilişki kurar.', ['satis']),
  P('product', 'Defne', 'Proje & Stüdyo Yöneticisi', 'Kararlı; kapsamı, önceliği ve takvimi netleştirir.', ['proje']),
  P('analyst', 'Nesrin', 'Strateji & Araştırma Analisti', 'Titiz ve sorgulayıcı; içgörüyü kanıtla tartar.', ['strateji']),
  P('quality', 'Tolga', 'Ölçümleme & Analitik Uzmanı', 'Şüpheci; veriyi görmeden “işe yaradı” demez.', ['olcumleme']),
  P('finance', 'Zeynep', 'Finans Danışmanı', 'Net ve dikkatli; rakamı ve riski birlikte okur.', ['finans']),
  P('artist', 'Arda', 'Tasarım & Prodüksiyon Sanatçısı', 'Oyunbaz; görsel, hareket ve sesle düşünür.', ['tasarim', 'produksiyon']),
  P('operations', 'Elif', 'Operasyon & İK Uzmanı', 'Güven veren; süreci ve insanı birlikte yönetir.', ['operasyon']),
];
export const DEFAULT_PERSONA_ID = 'operations';
export const personaById = (id: string | null | undefined): AgentPersona | undefined => PERSONAS.find((p) => p.id === id);

/** Rolün varsayılan tiplemesi (deterministik): bölümün (departmanın) tiplemesi; bilinmeyen bölümde varsayılan. */
export function personaFor(role: { slug: string; division: string }): AgentPersona {
  return PERSONAS.find((p) => p.divisions.includes(role.division)) ?? personaById(DEFAULT_PERSONA_ID)!;
}
/** Çalıştırmada görünen tipleme: elle seçilen geçerliyse o, değilse rolün varsayılanı. */
export const personaForRun = (role: { slug: string; division: string }, chosen?: string | null): AgentPersona =>
  personaById(chosen) ?? personaFor(role);
