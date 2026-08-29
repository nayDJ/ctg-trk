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

interface Official {
    id: number;
    name: string;
    position: string;
    photo: string | null;
    sort_order: number;
    is_published: boolean;
    author: { name: string } | null;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
    is_auto: boolean;
    village_name: string | null;
}

export default function Officials({ officials }: { officials: Official[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Official | null>(null);
    const [form, setForm] = useState({ name: '', position: '', sort_order: '0', is_published: true });
    const [photo, setPhoto] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', position: '', sort_order: '0', is_published: true });
        setPhoto(null);
        setPreview(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (o: Official) => {
        setEditing(o);
        setForm({ name: o.name, position: o.position, sort_order: String(o.sort_order), is_published: o.is_published });
        setPhoto(null);
        setPreview(o.photo);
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
        data.append('position', form.position);
        data.append('sort_order', form.sort_order);
        data.append('is_published', form.is_published ? '1' : '0');
        if (photo) data.append('photo', photo);

        router.post(editing ? `/admin/pejabat/${editing.id}/update` : '/admin/pejabat', data, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Pejabat diperbarui.' : 'Pejabat ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (o: Official) => {
        router.delete(`/admin/pejabat/${o.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Pejabat dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? officials.filter((o) => [o.name, o.position, o.village_name].some((v) => v && v.toLowerCase().includes(q)))
        : officials;

    return (
        <AdminLayout>
            <Head title="Pejabat" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Pejabat</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Pejabat
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari nama, jabatan, kelurahan…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Foto</th>
                            <th className="px-5 py-3.5 font-medium">Nama</th>
                            <th className="px-5 py-3.5 font-medium">Jabatan</th>
                            <th className="px-5 py-3.5 font-medium">Urutan</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((o) => (
                            <tr key={o.id} className="hover:bg-muted/50">
                                <td className="px-5 py-3.5">
                                    {o.photo ? (
                                        <a href={o.photo} target="_blank" rel="noreferrer" className="block w-fit rounded-full ring-offset-2 hover:ring-2 hover:ring-primary/60" title="Klik untuk lihat foto penuh">
                                            <img src={o.photo} alt="" className="size-12 rounded-full object-cover" />
                                        </a>
                                    ) : (
                                        <span className="flex size-12 items-center justify-center rounded-full bg-surface-container-low text-[13px] text-text-muted" aria-hidden>
                                            —
                                        </span>
                                    )}
                                </td>
                                <td className="max-w-[300px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{o.name}</p>
                                        {o.is_auto && (
                                            <span className="shrink-0 rounded-full bg-info-bg px-2 py-0.5 text-[11px] font-medium text-info" title={`Lurah Kelurahan ${o.village_name ?? ''}`}>
                                                Otomatis dari Kelurahan
                                            </span>
                                        )}
                                        {o.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{o.position}</td>
                                <td className="px-5 py-3.5 text-text-secondary">{o.sort_order}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${o.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {o.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {o.can_edit && (
                                            <button type="button" onClick={() => openEdit(o)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {o.can_delete && (
                                            <ConfirmDelete
                                                title="Hapus Pejabat"
                                                description={
                                                    o.is_auto
                                                        ? `Lurah ini terhubung ke Kelurahan ${o.village_name ?? ''}. Menghapusnya juga akan mengosongkan Kepala Kelurahan di data Kelurahan.`
                                                        : `Pejabat "${o.name}" akan dihapus permanen.`
                                                }
                                                onConfirm={() => remove(o)}
                                            >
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
                        <DialogTitle>{editing ? 'Ubah Pejabat' : 'Tambah Pejabat'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="official-name" className="mb-1.5 block text-sm font-medium">Nama</Label>
                            <Input id="official-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                        </div>
                        <div>
                            <Label htmlFor="official-position" className="mb-1.5 block text-sm font-medium">Jabatan</Label>
                            <Input id="official-position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
                            {errors.position && <p className="mt-1 text-[13px] text-danger">{errors.position}</p>}
                        </div>
                        <div>
                            <Label htmlFor="official-photo" className="mb-1.5 block text-sm font-medium">Foto (opsional, maks. 5MB)</Label>
                            {preview && <img src={preview} alt="Pratinjau foto pejabat" className="mb-2 h-24 w-32 rounded-[8px] border border-border object-cover" />}
                            <Input id="official-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => onPickPhoto(e.target.files?.[0] ?? null)} />
                            {errors.photo && <p className="mt-1 text-[13px] text-danger">{errors.photo}</p>}
                        </div>
                        <div>
                            <Label htmlFor="official-sort" className="mb-1.5 block text-sm font-medium">Urutan</Label>
                            <Input id="official-sort" type="number" min={0} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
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