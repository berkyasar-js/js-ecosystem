import { NextResponse } from 'next/server';
import { createServer } from '@jscore/core/supabase/server';
import { publicOrigin, withBase } from '@/lib/base-path';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const next = url.searchParams.get('next');
  const origin = publicOrigin(url.origin);
  const safe = next && next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin';
  if (code) {
    const sb = await createServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(withBase(safe), origin));
  }
  return NextResponse.redirect(new URL(withBase('/login?error=auth'), origin));
}
