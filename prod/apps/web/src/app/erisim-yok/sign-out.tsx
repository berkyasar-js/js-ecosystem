'use client';
import { isSupabaseConfigured } from '@jscore/core/env';
import { createBrowser } from '@jscore/core/supabase/browser';

export function SignOutButton() {
  const out = async () => {
    if (isSupabaseConfigured()) await createBrowser().auth.signOut();
    location.href = '/login';
  };
  return <button className="btn mt-4" onClick={out}>Başka hesapla giriş yap</button>;
}
