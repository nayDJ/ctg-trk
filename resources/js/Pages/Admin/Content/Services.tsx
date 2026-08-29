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

interface Service {
    id: number;
    name: string;
    slug: string;
    description: string;
    requirements: string | null;
    procedure: string | null;
    estimated_time: string | null;
    form_url: string | null;
    is_active: boolean;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

export default function Services({ services }: { services: Service[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Service | null>(null);
    const [form, setForm] = useState({
        name: '',
        description: '',
        requirements: '',
        procedure: '',
        estimated_time: '',
        form_url: '',
        is_active: true,
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', description: '', requirements: '', procedure: '', estimated_time: '', form_url: '', is_active: true });
        setErrors({});
        setOpen(true);
    };

    const openEdit = (s: Service) => {
        setEditing(s);
        setForm({
            name: s.name,
            description: s.description,
            requirements: s.requirements ?? '',
            procedure: s.procedure ?? '',
            estimated_time: s.estimated_time ?? '',
            form_url: s.form_url ?? '',
            is_active: s.is_active,
        });
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const url = editing ? `/admin/layanan/${editing.id}/update` : '/admin/layanan';
        router.post(url, form, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Layanan diperbarui.' : 'Layanan ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const toggleActive = (s: Service) => {
        router.post(`/admin/layanan/${s.id}/update`, { ...s, is_active: !s.is_active });
    };

    const remove = (s: Service) => {
        router.delete(`/admin/layanan/${s.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Layanan dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? services.filter((s) => [s.name, s.slug].some((v) => v && v.toLowerCase().includes(q)))
        : services;

    return (
        <AdminLayout>
            <Head title="Layanan" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Layanan</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Layanan
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari nama layanan…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Nama</th>
                            <th className="px-5 py-3.5 font-medium">Estimasi Waktu</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((s) => (
                            <tr key={s.id} className="hover:bg-muted/50">
                                <td className="max-w-[300px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{s.name}</p>
                                        {s.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                    <p className="text-[13px] text-text-muted">{s.slug}</p>
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{s.estimated_time ?? '-'}</td>
                                <td className="px-5 py-3.5">
                                    {s.can_edit ? (
                                        <button
                                            type="button"
                                            onClick={() => toggleActive(s)}
                                            className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
                                                s.is_active ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'
                                            }`}
                                        >
                                            {s.is_active ? 'Aktif' : 'Nonaktif'}
                                        </button>
                                    ) : (
                                        <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${s.is_active ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                            {s.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    )}
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {s.can_edit && (
                                            <button type="button" onClick={() => openEdit(s)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {s.can_delete && (
                                            <ConfirmDelete title="Hapus Layanan" description={`Layanan "${s.name}" akan dihapus permanen.`} onConfirm={() => remove(s)}>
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
                        <DialogTitle>{editing ? 'Ubah Layanan' : 'Tambah Layanan'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="service-name" className="mb-1.5 block text-sm font-medium">Nama Layanan</Label>
                            <Input id="service-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                        </div>
                        <div>
                            <Label htmlFor="service-desc" className="mb-1.5 block text-sm font-medium">Deskripsi</Label>
                            <Textarea id="service-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                            {errors.description && <p className="mt-1 text-[13px] text-danger">{errors.description}</p>}
                        </div>
                        <div>
                            <Label htmlFor="service-req" className="mb-1.5 block text-sm font-medium">Persyaratan (satu baris per item)</Label>
                            <Textarea id="service-req" rows={3} value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
                        </div>
                        <div>
                            <Label htmlFor="service-proc" className="mb-1.5 block text-sm font-medium">Prosedur (satu langkah per baris)</Label>
                            <Textarea id="service-proc" rows={4} value={form.procedure} onChange={(e) => setForm({ ...form, procedure: e.target.value })} />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="service-time" className="mb-1.5 block text-sm font-medium">Estimasi Waktu</Label>
                                <Input id="service-time" value={form.estimated_time} onChange={(e) => setForm({ ...form, estimated_time: e.target.value })} />
                            </div>
                            <div>
                                <Label htmlFor="service-url" className="mb-1.5 block text-sm font-medium">Link Formulir (opsional)</Label>
                                <Input id="service-url" value={form.form_url} onChange={(e) => setForm({ ...form, form_url: e.target.value })} />
                                {errors.form_url && <p className="mt-1 text-[13px] text-danger">{errors.form_url}</p>}
                            </div>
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