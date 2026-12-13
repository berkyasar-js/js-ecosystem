/**
 * Erken erişim izin listesi (ACCESS_ALLOWLIST, virgülle ayrılmış e-postalar).
 * Liste boşsa kısıt yok. Doluysa yalnızca listedeki hesaplar kullanıcı uygulamasına ve yönetim paneline girer;
 * diğer oturumlar "/erisim-yok" sayfasına yönlenir. Ekibe açmak için değişkeni boşaltmak yeterli.
 */
export const parseAllowlist = (raw: string | undefined | null): string[] =>
  (raw ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

export const accessAllowed = (email: string | null | undefined, allowlist: string[]): boolean =>
  allowlist.length === 0 || (!!email && allowlist.includes(email.trim().toLowerCase()));

export const ACCESS_DENIED_PATH = '/erisim-yok';
