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
import { Textarea } from '@/components/ui/textarea';

interface Agenda {
    id: number;
    title: string;
    image_path: string | null;
    description: string | null;
    location: string | null;
    starts_at: string;
    ends_at: string | null;
    is_published: boolean;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

const toLocal = (value: string) => new Date(value).toISOString().slice(0, 16);

export default function Agendas({ agendas }: { agendas: Agenda[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Agenda | null>(null);
    const [form, setForm] = useState({ title: '', description: '', location: '', starts_at: '', ends_at: '', is_published: true });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ title: '', description: '', location: '', starts_at: '', ends_at: '', is_published: true });
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (a: Agenda) => {
        setEditing(a);
        setForm({
            title: a.title,
            description: a.description ?? '',
            location: a.location ?? '',
            starts_at: toLocal(a.starts_at),
            ends_at: a.ends_at ? toLocal(a.ends_at) : '',
            is_published: a.is_published,
        });
        setImageFile(null);
        setImagePreview(a.image_path ? `/storage/${a.image_path}` : null);
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const url = editing ? `/admin/agenda/${editing.id}/update` : '/admin/agenda';
        const formData = new FormData();
        formData.append('title', form.title);
        formData.append('description', form.description);
        formData.append('location', form.location);
        formData.append('starts_at', form.starts_at);
        formData.append('ends_at', form.ends_at);
        formData.append('is_published', form.is_published ? '1' : '0');
        if (imageFile) {
            formData.append('image', imageFile);
        }
        router.post(url, formData, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Agenda diperbarui.' : 'Agenda ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (a: Agenda) => {
        router.delete(`/admin/agenda/${a.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Agenda dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? agendas.filter((a) => [a.title, a.location].some((v) => v && v.toLowerCase().includes(q)))
        : agendas;

    return (
        <AdminLayout>
            <Head title="Agenda" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Agenda</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Agenda
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari judul, lokasi…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Judul</th>
                            <th className="px-5 py-3.5 font-medium">Waktu</th>
                            <th className="px-5 py-3.5 font-medium">Lokasi</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((a) => (
                            <tr key={a.id} className="hover:bg-muted/50">
                                <td className="max-w-[300px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{a.title}</p>
                                        {a.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">
                                    {new Date(a.starts_at).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{a.location ?? '-'}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${a.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {a.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {a.can_edit && (
                                            <button type="button" onClick={() => openEdit(a)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {a.can_delete && (
                                            <ConfirmDelete title="Hapus Agenda" description={`Agenda "${a.title}" akan dihapus permanen.`} onConfirm={() => remove(a)}>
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
                                <td colSpan={5} className="px-5 py-10 text-center text-text-muted">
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
                        <DialogTitle>{editing ? 'Ubah Agenda' : 'Tambah Agenda'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="agenda-title" className="mb-1.5 block text-sm font-medium">Judul</Label>
                            <Input id="agenda-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                            {errors.title && <p className="mt-1 text-[13px] text-danger">{errors.title}</p>}
                        </div>
                        <div>
                            <Label className="mb-1.5 block text-sm font-medium">Gambar (opsional, maks. 10MB)</Label>
                            {imagePreview && (
                                <img src={imagePreview} alt="Preview" className="mb-2 h-24 w-full rounded-[8px] border border-border object-cover" />
                            )}
                            <Input
                                id="agenda-image"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    setImageFile(file);
                                    if (file) {
                                        setImagePreview(URL.createObjectURL(file));
                                    } else {
                                        setImagePreview(editing?.image_path ? `/storage/${editing.image_path}` : null);
                                    }
                                }}
                            />
                            {errors.image && <p className="mt-1 text-[13px] text-danger">{errors.image}</p>}
                        </div>
                        <div>
                            <Label htmlFor="agenda-desc" className="mb-1.5 block text-sm font-medium">Deskripsi (opsional)</Label>
                            <Textarea id="agenda-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div>
                            <Label htmlFor="agenda-location" className="mb-1.5 block text-sm font-medium">Lokasi (opsional)</Label>
                            <Input id="agenda-location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="agenda-start" className="mb-1.5 block text-sm font-medium">Mulai</Label>
                                <Input id="agenda-start" type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
                                {errors.starts_at && <p className="mt-1 text-[13px] text-danger">{errors.starts_at}</p>}
                            </div>
                            <div>
                                <Label htmlFor="agenda-end" className="mb-1.5 block text-sm font-medium">Selesai (opsional)</Label>
                                <Input id="agenda-end" type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} />
                                {errors.ends_at && <p className="mt-1 text-[13px] text-danger">{errors.ends_at}</p>}
                            </div>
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