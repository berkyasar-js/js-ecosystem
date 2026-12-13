import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { BASE_PATH, publicOrigin } from '@/lib/base-path';
import { ACCESS_DENIED_PATH, accessAllowed, parseAllowlist } from '@jscore/contracts/src/access';

/** /admin/* sayfaları: oturum yoksa /login. Rol kontrolü sunucu layout'unda (servis rolüyle) yapılır; API rotaları kendi korumasını uygular. */
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const origin = publicOrigin(req.nextUrl.origin);
  const toLogin = () => {
    const u = new URL(`${BASE_PATH}/login`, origin);
    u.searchParams.set('next', req.nextUrl.pathname);
    return NextResponse.redirect(u);
  };
  if (!url || !anon) return req.cookies.get('jsdemo_account') ? NextResponse.next() : toLogin();
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user) return toLogin();
  // Erken erişim: listede olmayan oturum panele giremez → kullanıcı uygulamasının "erişim yok" sayfası (aynı alan adı, panelin yolu dışında).
  if (!accessAllowed(data.user.email, parseAllowlist(process.env.ACCESS_ALLOWLIST))) {
    return NextResponse.redirect(new URL(ACCESS_DENIED_PATH, origin));
  }
  return res;
}
export const config = { matcher: ['/admin/:path*'] };
