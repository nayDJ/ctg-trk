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

interface Slider {
    id: number;
    title: string | null;
    image: string;
    link_url: string | null;
    sort_order: number;
    is_published: boolean;
    author: { name: string } | null;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

export default function Sliders({ sliders }: { sliders: Slider[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Slider | null>(null);
    const [form, setForm] = useState({ title: '', link_url: '', sort_order: '0', is_published: true });
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ title: '', link_url: '', sort_order: '0', is_published: true });
        setImage(null);
        setPreview(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (s: Slider) => {
        setEditing(s);
        setForm({ title: s.title ?? '', link_url: s.link_url ?? '', sort_order: String(s.sort_order), is_published: s.is_published });
        setImage(null);
        setPreview(s.image);
        setErrors({});
        setOpen(true);
    };

    const onPickImage = (file: File | null) => {
        setImage(file);
        if (file) {
            setPreview(URL.createObjectURL(file));
        } else {
            setPreview(editing ? editing.image : null);
        }
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const data = new FormData();
        data.append('title', form.title);
        data.append('link_url', form.link_url);
        data.append('sort_order', form.sort_order);
        data.append('is_published', form.is_published ? '1' : '0');
        if (image) data.append('image', image);

        router.post(editing ? `/admin/slider/${editing.id}/update` : '/admin/slider', data, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Slider diperbarui.' : 'Slider ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (s: Slider) => {
        router.delete(`/admin/slider/${s.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Slider dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? sliders.filter((s) => [s.title, s.link_url].some((v) => v && v.toLowerCase().includes(q)))
        : sliders;

    return (
        <AdminLayout>
            <Head title="Slider Banner" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Slider Banner</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Slider
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari judul, link…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Gambar</th>
                            <th className="px-5 py-3.5 font-medium">Judul</th>
                            <th className="px-5 py-3.5 font-medium">Link</th>
                            <th className="px-5 py-3.5 font-medium">Urutan</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((s) => (
                            <tr key={s.id} className="hover:bg-muted/50">
                                <td className="px-5 py-3.5">
                                    {s.image && (
                                        <a href={s.image} target="_blank" rel="noreferrer" className="block w-fit rounded-[8px] ring-offset-2 hover:ring-2 hover:ring-primary/60" title="Klik untuk lihat gambar penuh">
                                            <img src={s.image} alt="" className="h-16 w-28 rounded-[8px] object-cover" />
                                        </a>
                                    )}
                                </td>
                                <td className="max-w-[280px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{s.title ?? '-'}</p>
                                        {s.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                </td>
                                <td className="max-w-[200px] truncate px-5 py-3.5 text-text-secondary">{s.link_url ?? '-'}</td>
                                <td className="px-5 py-3.5 text-text-secondary">{s.sort_order}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${s.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {s.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {s.can_edit && (
                                            <button type="button" onClick={() => openEdit(s)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {s.can_delete && (
                                            <ConfirmDelete title="Hapus Slider" description={`Slider "${s.title ?? s.image}" akan dihapus permanen.`} onConfirm={() => remove(s)}>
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
                                <td colSpan={6} className="px-5 py-10 text-center text-text-muted">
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
                        <DialogTitle>{editing ? 'Ubah Slider' : 'Tambah Slider'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="slider-image" className="mb-1.5 block text-sm font-medium">Gambar (maks. 5MB)</Label>
                            {preview && <img src={preview} alt="Pratinjau slider" className="mb-2 h-24 w-full rounded-[8px] border border-border object-cover" />}
                            <Input id="slider-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => onPickImage(e.target.files?.[0] ?? null)} />
                            {errors.image && <p className="mt-1 text-[13px] text-danger">{errors.image}</p>}
                        </div>
                        <div>
                            <Label htmlFor="slider-title" className="mb-1.5 block text-sm font-medium">Judul (opsional)</Label>
                            <Input id="slider-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                            {errors.title && <p className="mt-1 text-[13px] text-danger">{errors.title}</p>}
                        </div>
                        <div>
                            <Label htmlFor="slider-link" className="mb-1.5 block text-sm font-medium">Tautan (opsional)</Label>
                            <Input id="slider-link" value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} />
                            {errors.link_url && <p className="mt-1 text-[13px] text-danger">{errors.link_url}</p>}
                        </div>
                        <div>
                            <Label htmlFor="slider-sort" className="mb-1.5 block text-sm font-medium">Urutan</Label>
                            <Input id="slider-sort" type="number" min={0} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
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