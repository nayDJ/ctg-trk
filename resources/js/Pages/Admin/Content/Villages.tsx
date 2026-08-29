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

interface Village {
    id: number;
    name: string;
    leader_name: string | null;
    description: string | null;
    photo: string | null;
    sort_order: number;
    is_published: boolean;
    author: { name: string } | null;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

export default function Villages({ villages }: { villages: Village[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Village | null>(null);
    const [form, setForm] = useState({ name: '', leader_name: '', description: '', sort_order: '0', is_published: true });
    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', leader_name: '', description: '', sort_order: '0', is_published: true });
        setPhoto(null);
        setPreview(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (v: Village) => {
        setEditing(v);
        setForm({ name: v.name, leader_name: v.leader_name ?? '', description: v.description ?? '', sort_order: String(v.sort_order), is_published: v.is_published });
        setPhoto(null);
        setPreview(v.photo);
        setErrors({});
        setOpen(true);
    };

    const onPickPhoto = (file: File | null) => {
        setPhoto(file);
        if (file) {
            setPreview(URL.createObjectURL(file));
        } else {
            setPreview(editing?.photo ?? null);
        }
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const data = new FormData();
        data.append('name', form.name);
        data.append('leader_name', form.leader_name);
        data.append('description', form.description);
        data.append('sort_order', form.sort_order);
        data.append('is_published', form.is_published ? '1' : '0');
        if (photo) data.append('photo', photo);

        router.post(editing ? `/admin/kelurahan/${editing.id}/update` : '/admin/kelurahan', data, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Kelurahan diperbarui.' : 'Kelurahan ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (v: Village) => {
        router.delete(`/admin/kelurahan/${v.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Kelurahan dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? villages.filter((v) => [v.name, v.leader_name].some((x) => x && x.toLowerCase().includes(q)))
        : villages;

    return (
        <AdminLayout>
            <Head title="Kelurahan" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Kelurahan</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Kelurahan
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari nama kelurahan, kepala kelurahan…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Foto</th>
                            <th className="px-5 py-3.5 font-medium">Nama</th>
                            <th className="px-5 py-3.5 font-medium">Kepala Kelurahan</th>
                            <th className="px-5 py-3.5 font-medium">Urutan</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((v) => (
                            <tr key={v.id} className="hover:bg-muted/50">
                                <td className="px-5 py-3.5">
                                    {v.photo ? (
                                        <a href={v.photo} target="_blank" rel="noreferrer" className="block w-fit rounded-full ring-offset-2 hover:ring-2 hover:ring-primary/60" title="Klik untuk lihat foto penuh">
                                            <img src={v.photo} alt="" className="size-12 rounded-full object-cover" />
                                        </a>
                                    ) : (
                                        <span className="flex size-12 items-center justify-center rounded-full bg-surface-container-low text-[13px] text-text-muted" aria-hidden>
                                            —
                                        </span>
                                    )}
                                </td>
                                <td className="max-w-[300px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{v.name}</p>
                                        {v.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                    {v.description && <p className="truncate text-[13px] text-text-muted">{v.description}</p>}
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{v.leader_name ?? '-'}</td>
                                <td className="px-5 py-3.5 text-text-secondary">{v.sort_order}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${v.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {v.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {v.can_edit && (
                                            <button type="button" onClick={() => openEdit(v)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {v.can_delete && (
                                            <ConfirmDelete title="Hapus Kelurahan" description={`Kelurahan "${v.name}" akan dihapus permanen.`} onConfirm={() => remove(v)}>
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
                        <DialogTitle>{editing ? 'Ubah Kelurahan' : 'Tambah Kelurahan'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="village-name" className="mb-1.5 block text-sm font-medium">Nama Kelurahan</Label>
                            <Input id="village-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                        </div>
                        <div>
                            <Label htmlFor="village-leader" className="mb-1.5 block text-sm font-medium">Kepala Kelurahan (opsional)</Label>
                            <Input id="village-leader" value={form.leader_name} onChange={(e) => setForm({ ...form, leader_name: e.target.value })} />
                        </div>
                        <div>
                            <Label htmlFor="village-desc" className="mb-1.5 block text-sm font-medium">Deskripsi (opsional, maks. 500 karakter)</Label>
                            <Textarea id="village-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        </div>
                        <div>
                            <Label htmlFor="village-photo" className="mb-1.5 block text-sm font-medium">Foto (opsional, maks. 5MB)</Label>
                            {preview && <img src={preview} alt="Pratinjau foto kelurahan" className="mb-2 h-24 w-32 rounded-[8px] border border-border object-cover" />}
                            <Input id="village-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => onPickPhoto(e.target.files?.[0] ?? null)} />
                            {errors.photo && <p className="mt-1 text-[13px] text-danger">{errors.photo}</p>}
                        </div>
                        <div>
                            <Label htmlFor="village-sort" className="mb-1.5 block text-sm font-medium">Urutan</Label>
                            <Input id="village-sort" type="number" min={0} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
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