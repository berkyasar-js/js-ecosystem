import { describe, expect, it } from 'vitest';
import { accessAllowed, parseAllowlist } from '@jscore/contracts';

describe('erken erişim izin listesi', () => {
  it('boş liste = herkes', () => {
    expect(parseAllowlist(undefined)).toEqual([]);
    expect(accessAllowed('kim@x.co', parseAllowlist(''))).toBe(true);
  });
  it('yalnızca listedeki e-postalar; büyük/küçük harf ve boşluk önemsiz', () => {
    const list = parseAllowlist(' Batuhan.Yasar@jobsstudio.co , info@jobsstudio.co ,');
    expect(list).toEqual(['batuhan.yasar@jobsstudio.co', 'info@jobsstudio.co']);
    expect(accessAllowed('INFO@jobsstudio.co', list)).toBe(true);
    expect(accessAllowed('ekip@jobsstudio.co', list)).toBe(false);
    expect(accessAllowed(undefined, list)).toBe(false);
  });
});
