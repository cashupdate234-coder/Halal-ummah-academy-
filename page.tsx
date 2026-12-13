import AdminPageClient from './page-client';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Admin Dashboard' };

export default function AdminPage() {
  return <AdminPageClient />;
}
