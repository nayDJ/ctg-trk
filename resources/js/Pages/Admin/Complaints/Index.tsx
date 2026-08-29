import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminPagination from '@/components/AdminPagination';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface Row {
    id: number;
    ticket: string;
    pelapor: string;
    category: string | null;
    status: string;
    tone: string;
    submitted_at: string;
}

interface Props {
    complaints: { data: Row[]; links: { url: string | null; label: string; active: boolean }[] };
    filters: { status?: string | null; category?: string | null; search?: string | null };
    statuses: { value: string; label: string }[];
    categories: { id: number; name: string }[];
}

// DS 29: tabel komponen utama admin — search, filter, pagination, badge status.
export default function ComplaintsIndex({ complaints, filters, statuses, categories }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');

    const apply = (patch: Record<string, string | undefined>) => {
        router.get('/admin/pengaduan', { ...filters, ...patch }, { preserveState: true, replace: true });
    };

    const searchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        apply({ search: search || undefined });
    };

    return (
        <AdminLayout>
            <Head title="Pengaduan" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Pengaduan</h1>
                <form onSubmit={searchSubmit} className="flex gap-2">
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari tiket / judul / pelapor…" className="w-64" />
                    <Button type="submit" variant="outline" size="icon" aria-label="Cari">
                        <Search className="size-4" />
                    </Button>
                </form>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
                <Select value={filters.status ?? undefined} onValueChange={(v) => apply({ status: !v || v === 'all' ? undefined : v })}>                    <SelectTrigger className="w-48">
                        <SelectValue placeholder="Semua status">
                            {statuses.find((s) => s.value === filters.status)?.label}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua status</SelectItem>
                        {statuses.map((s) => (
                            <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={filters.category ?? undefined} onValueChange={(v) => apply({ category: !v || v === 'all' ? undefined : v })}>
                    <SelectTrigger className="w-48">
                        <SelectValue placeholder="Semua kategori">
                            {categories.find((c) => String(c.id) === filters.category)?.name}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Semua kategori</SelectItem>
                        {categories.map((c) => (
                            <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[760px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Tiket</th>
                            <th className="px-5 py-3.5 font-medium">Pelapor</th>
                            <th className="px-5 py-3.5 font-medium">Kategori</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Tanggal</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {complaints.data.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-5 py-10 text-center text-text-secondary">Belum ada pengaduan.</td>
                            </tr>
                        ) : (
                            complaints.data.map((c) => (
                                <tr key={c.id} className="hover:bg-muted/50">
                                    <td className="px-5 py-3.5 font-mono text-[13px]">{c.ticket}</td>
                                    <td className="px-5 py-3.5">{c.pelapor}</td>
                                    <td className="px-5 py-3.5 text-text-secondary">{c.category}</td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
                                    </td>
                                    <td className="px-5 py-3.5 text-text-secondary">{c.submitted_at}</td>
                                    <td className="px-5 py-3.5">
                                        <Link href={`/admin/pengaduan/${c.id}`} className="text-sm font-medium text-primary hover:underline">
                                            Detail
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <AdminPagination links={complaints.links} />
        </AdminLayout>
    );
}