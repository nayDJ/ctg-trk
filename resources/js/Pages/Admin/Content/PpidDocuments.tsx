import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminSearch from '@/components/AdminSearch';
import { toast } from '@/components/ToastProvider';
import { Button } from '@/components/ui/button';
import { ConfirmDelete } from '@/components/ui/confirm-delete';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface PpidDocument {
    id: number;
    title: string;
    category: string | null;
    file_path: string;
    is_published: boolean;
    author: { name: string } | null;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

export default function PpidDocuments({ documents }: { documents: PpidDocument[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<PpidDocument | null>(null);
    const [form, setForm] = useState({ title: '', category: '', is_published: true });
    const [file, setFile] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ title: '', category: '', is_published: true });
        setFile(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (d: PpidDocument) => {
        setEditing(d);
        setForm({ title: d.title, category: d.category ?? '', is_published: d.is_published });
        setFile(null);
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const data = new FormData();
        data.append('title', form.title);
        data.append('category', form.category);
        data.append('is_published', form.is_published ? '1' : '0');
        if (file) data.append('file', file);

        router.post(editing ? `/admin/dokumen-ppid/${editing.id}/update` : '/admin/dokumen-ppid', data, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Dokumen diperbarui.' : 'Dokumen ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (d: PpidDocument) => {
        router.delete(`/admin/dokumen-ppid/${d.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Dokumen dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? documents.filter((d) => [d.title, d.category].some((v) => v && v.toLowerCase().includes(q)))
        : documents;

    return (
        <AdminLayout>
            <Head title="Dokumen PPID" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Dokumen PPID</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Dokumen
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari judul, kategori…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Judul</th>
                            <th className="px-5 py-3.5 font-medium">Kategori</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((d) => (
                            <tr key={d.id} className="hover:bg-muted/50">
                                <td className="max-w-[420px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <FileText className="size-4 shrink-0 text-text-muted" aria-hidden />
                                        <p className="truncate font-medium">{d.title}</p>
                                        {d.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{d.category ?? '-'}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${d.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {d.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {d.can_edit && (
                                            <button type="button" onClick={() => openEdit(d)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {d.can_delete && (
                                            <ConfirmDelete title="Hapus Dokumen" description={`Dokumen "${d.title}" akan dihapus permanen.`} onConfirm={() => remove(d)}>
                                                <button type="button" className="text-text-secondary hover:text-danger" aria-label="Hapus">
                                                    <Trash2 className="size-4" />
                                                </button>
                                            </ConfirmDelete>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-5 py-10 text-center text-text-muted">
                                    Tidak ada data{search.trim() ? ` untuk "${search.trim()}"` : ''}.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Ubah Dokumen' : 'Tambah Dokumen'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="doc-title" className="mb-1.5 block text-sm font-medium">Judul</Label>
                            <Input id="doc-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                            {errors.title && <p className="mt-1 text-[13px] text-danger">{errors.title}</p>}
                        </div>
                        <div>
                            <Label htmlFor="doc-category" className="mb-1.5 block text-sm font-medium">Kategori (opsional)</Label>
                            <Input id="doc-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                        </div>
                        <div>
                            <Label htmlFor="doc-file" className="mb-1.5 block text-sm font-medium">Berkas PDF {editing ? '(kosongkan jika tetap)' : ''} (maks. 10MB)</Label>
                            <Input id="doc-file" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                            {errors.file && <p className="mt-1 text-[13px] text-danger">{errors.file}</p>}
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="size-4 accent-primary" />
                            Terbitkan
                        </label>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                        <Button onClick={save} disabled={processing}>{processing ? 'Menyimpan…' : 'Simpan'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}