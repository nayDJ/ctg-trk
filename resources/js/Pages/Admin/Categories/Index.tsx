import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminSearch from '@/components/AdminSearch';
import { toast } from '@/components/ToastProvider';
import { Button } from '@/components/ui/button';
import { ConfirmDelete } from '@/components/ui/confirm-delete';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Category {
    id: number;
    name: string;
    slug: string;
    is_active: boolean;
    complaints_count: number;
}

export default function CategoriesIndex({ categories }: { categories: Category[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);
    const [form, setForm] = useState({ name: '', is_active: true });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', is_active: true });
        setErrors({});
        setOpen(true);
    };

    const openEdit = (c: Category) => {
        setEditing(c);
        setForm({ name: c.name, is_active: c.is_active });
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const url = editing ? `/admin/kategori/${editing.id}/update` : '/admin/kategori';
        const method = editing ? 'put' : 'post';

        router.post(url, form, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Kategori diperbarui.' : 'Kategori ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const toggleActive = (c: Category) => {
        router.post(`/admin/kategori/${c.id}/update`, { name: c.name, is_active: !c.is_active });
    };

    const remove = (c: Category) => {
        router.delete(`/admin/kategori/${c.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Kategori dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? categories.filter((c) => [c.name, c.slug].some((v) => v && v.toLowerCase().includes(q)))
        : categories;

    return (
        <AdminLayout>
            <Head title="Kategori" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Kategori Pengaduan</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Kategori
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari nama kategori…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Nama</th>
                            <th className="px-5 py-3.5 font-medium">Slug</th>
                            <th className="px-5 py-3.5 font-medium">Pengaduan</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((c) => (
                            <tr key={c.id} className="hover:bg-muted/50">
                                <td className="px-5 py-3.5 font-medium">{c.name}</td>
                                <td className="px-5 py-3.5 font-mono text-[13px] text-text-secondary">{c.slug}</td>
                                <td className="px-5 py-3.5">{c.complaints_count}</td>
                                <td className="px-5 py-3.5">
                                    <button
                                        type="button"
                                        onClick={() => toggleActive(c)}
                                        className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
                                            c.is_active ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'
                                        }`}
                                    >
                                        {c.is_active ? 'Aktif' : 'Nonaktif'}
                                    </button>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        <button type="button" onClick={() => openEdit(c)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                            <Pencil className="size-4" />
                                        </button>
                                        <ConfirmDelete title="Hapus Kategori" description={`Kategori "${c.name}" akan dihapus permanen.`} onConfirm={() => remove(c)}>
                                            <button type="button" className="text-text-secondary hover:text-danger" aria-label="Hapus">
                                                <Trash2 className="size-4" />
                                            </button>
                                        </ConfirmDelete>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-5 py-10 text-center text-text-muted">
                                    Tidak ada data{search.trim() ? ` untuk "${search.trim()}"` : ''}.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Ubah Kategori' : 'Tambah Kategori'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="cat-name" className="mb-1.5 block text-sm font-medium">Nama Kategori</Label>
                            <Input id="cat-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="size-4 accent-primary" />
                            Aktif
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