import type { Metadata } from 'next';
import { SignOutButton } from './sign-out';

export const metadata: Metadata = { title: 'Erişim henüz açılmadı · JS Workspace' };

/** Erken erişim döneminde izin listesinde olmayan oturumlar buraya yönlenir (ACCESS_ALLOWLIST). */
export default function AccessPending() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="card max-w-md text-center">
        <h1 className="text-lg font-semibold">Erişim henüz açılmadı</h1>
        <p className="mt-2 text-sm text-muted">
          JS Workspace şu an kurulum aşamasında ve yalnızca yöneticilere açık. Ekibe açıldığında bu hesapla giriş yapabileceksin.
        </p>
        <p className="mt-2 text-sm text-muted">Sorun olduğunu düşünüyorsan Jobs Studio yönetimine yaz.</p>
        <SignOutButton />
      </div>
    </main>
  );
}
