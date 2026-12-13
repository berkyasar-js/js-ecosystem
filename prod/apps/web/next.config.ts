import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@jscore/contracts', '@jscore/core', '@jscore/agents', '@jscore/office-ui', '@jscore/ai-hub'],
  poweredByHeader: false,
  /**
   * Yönetim paneli ayrı Vercel projesinde çalışır, aynı alan adından sunulur: os.jobsstudio.co/yonetim/* → panel (basePath /yonetim).
   * Aynı alan adı = ortak Supabase oturum çerezi (tek giriş). ADMIN_ORIGIN panelin kendi adresi.
   */
  async rewrites() {
    const admin = (process.env.ADMIN_ORIGIN ?? 'https://js-ecosystem-admin.vercel.app').replace(/\/$/, '');
    return [
      { source: '/yonetim', destination: `${admin}/yonetim` },
      { source: '/yonetim/:path*', destination: `${admin}/yonetim/:path*` },
    ];
  },
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ] }];
  },
};
export default config;
