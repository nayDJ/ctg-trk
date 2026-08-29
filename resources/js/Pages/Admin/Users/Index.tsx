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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface UserRow {
    id: number;
    name: string;
    email: string;
    role: string;
    role_label: string;
    created_at: string;
}

const roleOptions = [
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'user', label: 'User' },
];

export default function UsersIndex({ users, can_manage }: { users: UserRow[]; can_manage: boolean }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<UserRow | null>(null);
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'admin' });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', email: '', password: '', role: 'admin' });
        setErrors({});
        setOpen(true);
    };

    const openEdit = (u: UserRow) => {
        setEditing(u);
        setForm({ name: u.name, email: u.email, password: '', role: u.role });
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const url = editing ? `/admin/users/${editing.id}/update` : '/admin/users';
        const method = editing ? 'put' : 'post';

        router.post(url, form, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'User diperbarui.' : 'User ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (u: UserRow) => {
        router.delete(`/admin/users/${u.id}`, {
            preserveScroll: true,
            onSuccess: () => toast.add({ type: 'success', description: 'User dihapus.' }),
            onError: (err) => toast.add({ type: 'error', description: err.error ?? 'Gagal menghapus.' }),
        });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? users.filter((u) => [u.name, u.email, u.role, u.role_label].some((v) => v && v.toLowerCase().includes(q)))
        : users;

    return (
        <AdminLayout>
            <Head title="Users" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Manajemen Users</h1>
                {can_manage && (
                    <Button onClick={openCreate} className="h-10 text-sm">
                        <Plus className="mr-1.5 size-4" aria-hidden /> Tambah User
                    </Button>
                )}
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari nama, email, role…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[520px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Nama</th>
                            <th className="px-5 py-3.5 font-medium">Email</th>
                            <th className="px-5 py-3.5 font-medium">Role</th>
                            <th className="px-5 py-3.5 font-medium">Dibuat</th>
                            {can_manage && <th className="px-5 py-3.5 font-medium">Aksi</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((u) => (
                            <tr key={u.id} className="hover:bg-muted/50">
                                <td className="px-5 py-3.5 font-medium">{u.name}</td>
                                <td className="px-5 py-3.5 text-text-secondary">{u.email}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[13px] font-medium ${u.role === 'super_admin' ? 'bg-primary-light text-primary' : u.role === 'user' ? 'bg-[#EEF0EF] text-text-muted' : 'bg-success-bg text-success'}`}>
                                        {u.role_label}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{u.created_at}</td>
                                {can_manage && (
                                    <td className="px-5 py-3.5">
                                        <div className="flex gap-2">
                                            <button type="button" onClick={() => openEdit(u)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                            <ConfirmDelete title="Hapus User" description={`Akses "${u.name}" ke panel admin akan dicabut permanen.`} onConfirm={() => remove(u)}>
                                            <button type="button" className="text-text-secondary hover:text-danger" aria-label="Hapus">
                                                <Trash2 className="size-4" />
                                            </button>
                                        </ConfirmDelete>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={can_manage ? 5 : 4} className="px-5 py-10 text-center text-text-muted">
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
                        <DialogTitle>{editing ? 'Ubah Admin' : 'Tambah Admin'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="user-name" className="mb-1.5 block text-sm font-medium">Nama</Label>
                            <Input id="user-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                            {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                        </div>
                        <div>
                            <Label htmlFor="user-email" className="mb-1.5 block text-sm font-medium">Email</Label>
                            <Input id="user-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                            {errors.email && <p className="mt-1 text-[13px] text-danger">{errors.email}</p>}
                        </div>
                        <div>
                            <Label htmlFor="user-password" className="mb-1.5 block text-sm font-medium">
                                Password {editing && <span className="text-text-muted">(kosongkan jika tidak diubah)</span>}
                            </Label>
                            <Input id="user-password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
                            {errors.password && <p className="mt-1 text-[13px] text-danger">{errors.password}</p>}
                        </div>
                        <div>
                            <Label htmlFor="user-role" className="mb-1.5 block text-sm font-medium">Role</Label>
                            <Select value={form.role} onValueChange={(role) => setForm({ ...form, role: role ?? 'admin' })}>
                                <SelectTrigger id="user-role" className="w-full">
                                    <SelectValue>
                                        {roleOptions.find((r) => r.value === form.role)?.label}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {roleOptions.map((r) => (
                                        <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.role && <p className="mt-1 text-[13px] text-danger">{errors.role}</p>}
                        </div>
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