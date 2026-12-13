import type { NextConfig } from 'next';

const config: NextConfig = {
  // Canlıda os.jobsstudio.co/yonetim altında (web uygulaması bu yolu panele yönlendirir).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  transpilePackages: ['@jscore/contracts', '@jscore/core'],
  poweredByHeader: false,
  async headers() {
    return [{ source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'same-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Cache-Control', value: 'no-store' },
    ] }];
  },
};
export default config;
