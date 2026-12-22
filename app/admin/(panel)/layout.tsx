import { AdminShell } from '@/components/admin/AdminShell';
export const metadata = { title: 'Admin', robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <AdminShell>{children}</AdminShell>; }
