import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminPagination from '@/components/AdminPagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface LogRow {
    id: number;
    admin: string | null;
    action: string;
    entity: string | null;
    details: Record<string, unknown> | null;
    ip: string | null;
    created_at: string;
}

export default function AuditLogsIndex({ logs, filters }: { logs: { data: LogRow[]; links: { url: string | null; label: string; active: boolean }[] }; filters: { search?: string } }) {
    const [search, setSearch] = useState(filters.search ?? '');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/audit-log', { search: search || undefined }, { preserveState: true, replace: true });
    };

    return (
        <AdminLayout>
            <Head title="Audit Log" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Audit Log</h1>
                <form onSubmit={submit} className="flex gap-2">
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari aksi / entitas…" className="w-64" />
                    <Button type="submit" variant="outline" size="icon" aria-label="Cari">
                        <Search className="size-4" />
                    </Button>
                </form>
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Waktu</th>
                            <th className="px-5 py-3.5 font-medium">Admin</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                            <th className="px-5 py-3.5 font-medium">Entitas</th>
                            <th className="px-5 py-3.5 font-medium">Detail</th>
                            <th className="px-5 py-3.5 font-medium">IP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {logs.data.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-5 py-10 text-center text-text-secondary">Belum ada aktivitas tercatat.</td>
                            </tr>
                        ) : (
                            logs.data.map((l) => (
                                <tr key={l.id} className="hover:bg-muted/50">
                                    <td className="px-5 py-3.5 whitespace-nowrap text-text-secondary">{l.created_at}</td>
                                    <td className="px-5 py-3.5">{l.admin ?? '—'}</td>
                                    <td className="px-5 py-3.5">
                                        <span className="rounded-full bg-primary-light px-2.5 py-0.5 text-[13px] font-medium text-primary">{l.action}</span>
                                    </td>
                                    <td className="px-5 py-3.5 font-mono text-[13px] text-text-secondary">{l.entity ?? '—'}</td>
                                    <td className="max-w-[280px] truncate px-5 py-3.5 text-text-secondary">{l.details ? JSON.stringify(l.details) : '—'}</td>
                                    <td className="px-5 py-3.5 font-mono text-[13px] text-text-muted">{l.ip ?? '—'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <AdminPagination links={logs.links} />
        </AdminLayout>
    );
}