/**
 * Panel bir yol ön eki altında yayınlanabilir (canlıda os.jobsstudio.co/yonetim → NEXT_PUBLIC_BASE_PATH=/yonetim).
 * next/link, next/navigation ve redirect() ön eki kendisi ekler; elle yazılan fetch, <a>, <img> ve tam URL'ler bu yardımcıyı kullanır.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/$/, '');
export const withBase = (path: string): string => (path.startsWith('/') && !path.startsWith('//') ? `${BASE_PATH}${path}` : path);

/**
 * Herkese açık köken: panel başka bir alan adından (os.jobsstudio.co) proxy ile sunulduğunda isteğin kendi kökeni
 * (js-ecosystem-admin.vercel.app) değil, ADMIN_URL'in kökeni kullanılır; yönlendirmeler kullanıcının bulunduğu alan adında kalır.
 */
export const publicOrigin = (fallback: string): string => {
  const raw = process.env.ADMIN_URL ?? process.env.NEXT_PUBLIC_ADMIN_URL;
  try { return raw ? new URL(raw).origin : fallback; } catch { return fallback; }
};
