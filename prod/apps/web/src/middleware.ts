import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { ACCESS_DENIED_PATH, accessAllowed, parseAllowlist } from '@jscore/contracts/src/access';

export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const toLogin = () => {
    const u = req.nextUrl.clone();
    u.pathname = '/login';
    u.search = '';
    u.searchParams.set('next', req.nextUrl.pathname);
    return NextResponse.redirect(u);
  };
  // DEMO modu: Supabase yok → rol seçici cookie'si yeterli.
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
  // Erken erişim: ACCESS_ALLOWLIST doluysa yalnızca listedeki hesaplar girer.
  if (!accessAllowed(data.user.email, parseAllowlist(process.env.ACCESS_ALLOWLIST))) {
    const u = req.nextUrl.clone(); u.pathname = ACCESS_DENIED_PATH; u.search = '';
    return NextResponse.redirect(u);
  }
  return res;
}

export const config = { matcher: ['/app/:path*'] };
