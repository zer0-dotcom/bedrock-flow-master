import type { Metadata } from 'next';
import { requireAdminPage } from '@/lib/admin-guard';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

// MP-C — Layer 2 server-component guard. Runs for every /admin/* page because
// the layout wraps them all. Non-admins (no/forged/expired token, or a role
// without platform:manage) get a canonical 404 via notFound() — the route never
// leaks its existence. Gate is platform:manage, so FOUNDER + ADMIN both pass.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  requireAdminPage();
  return <>{children}</>;
}
