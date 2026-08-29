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

interface Gallery {
    id: number;
    caption: string | null;
    image: string;
    credit: string | null;
    is_published: boolean;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

export default function Galleries({ galleries }: { galleries: Gallery[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Gallery | null>(null);
    const [form, setForm] = useState({ caption: '', credit: '', is_published: true });
    const [image, setImage] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ caption: '', credit: '', is_published: true });
        setImage(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (g: Gallery) => {
        setEditing(g);
        setForm({ caption: g.caption ?? '', credit: g.credit ?? '', is_published: g.is_published });
        setImage(null);
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const data = new FormData();
        data.append('caption', form.caption);
        data.append('credit', form.credit);
        data.append('is_published', form.is_published ? '1' : '0');
        if (image) data.append('image', image);

        router.post(editing ? `/admin/galeri/${editing.id}/update` : '/admin/galeri', data, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Foto diperbarui.' : 'Foto ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (g: Gallery) => {
        router.delete(`/admin/galeri/${g.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Foto dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? galleries.filter((g) => [g.caption, g.credit].some((v) => v && v.toLowerCase().includes(q)))
        : galleries;

    return (
        <AdminLayout>
            <Head title="Galeri" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Galeri</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Foto
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari keterangan, kredit…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Foto</th>
                            <th className="px-5 py-3.5 font-medium">Keterangan</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((g) => (
                            <tr key={g.id} className="hover:bg-muted/50">
                                <td className="px-5 py-3.5">
                                    <img src={`/storage/${g.image}`} alt={g.caption ?? 'Foto'} className="size-14 rounded-md border border-border object-cover" />
                                </td>
                                <td className="max-w-[300px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{g.caption ?? '-'}</p>
                                        {g.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                    {g.credit ? <p className="truncate text-[13px] text-text-muted">{g.credit}</p> : null}
                                </td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${g.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {g.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {g.can_edit && (
                                            <button type="button" onClick={() => openEdit(g)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {g.can_delete && (
                                            <ConfirmDelete title="Hapus Foto" description="Foto ini akan dihapus permanen." onConfirm={() => remove(g)}>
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Ubah Foto' : 'Tambah Foto'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="gallery-image" className="mb-1.5 block text-sm font-medium">
                                {editing ? 'Ganti Foto (opsional, maks. 5MB)' : 'Foto (maks. 5MB)'}
                            </Label>
                            <Input id="gallery-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImage(e.target.files?.[0] ?? null)} />
                            {errors.image && <p className="mt-1 text-[13px] text-danger">{errors.image}</p>}
                        </div>
                        <div>
                            <Label htmlFor="gallery-caption" className="mb-1.5 block text-sm font-medium">Keterangan (opsional)</Label>
                            <Input id="gallery-caption" value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} />
                        </div>
                        <div>
                            <Label htmlFor="gallery-credit" className="mb-1.5 block text-sm font-medium">Kredit (opsional)</Label>
                            <Input id="gallery-credit" value={form.credit} onChange={(e) => setForm({ ...form, credit: e.target.value })} />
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