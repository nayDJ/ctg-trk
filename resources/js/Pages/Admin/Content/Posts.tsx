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

interface Post {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    body: string;
    cover_image: string | null;
    cover_credit: string | null;
    is_published: boolean;
    published_at: string | null;
    author: { name: string } | null;
    can_edit: boolean;
    can_delete: boolean;
    is_owner: boolean;
}

export default function Posts({ posts }: { posts: Post[] }) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Post | null>(null);
    const [form, setForm] = useState({ title: '', excerpt: '', body: '', cover_credit: '', is_published: true });
    const [cover, setCover] = useState<File | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const openCreate = () => {
        setEditing(null);
        setForm({ title: '', excerpt: '', body: '', cover_credit: '', is_published: true });
        setCover(null);
        setErrors({});
        setOpen(true);
    };

    const openEdit = (p: Post) => {
        setEditing(p);
        setForm({ title: p.title, excerpt: p.excerpt ?? '', body: p.body, cover_credit: p.cover_credit ?? '', is_published: p.is_published });
        setCover(null);
        setErrors({});
        setOpen(true);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const data = new FormData();
        data.append('title', form.title);
        data.append('excerpt', form.excerpt);
        data.append('body', form.body);
        data.append('cover_credit', form.cover_credit);
        data.append('is_published', form.is_published ? '1' : '0');
        if (cover) data.append('cover_image', cover);

        router.post(editing ? `/admin/berita/${editing.id}/update` : '/admin/berita', data, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                setOpen(false);
                toast.add({ type: 'success', description: editing ? 'Berita diperbarui.' : 'Berita ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const remove = (p: Post) => {
        router.delete(`/admin/berita/${p.id}`, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Berita dihapus.' }) });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? posts.filter((p) => [p.title, p.slug, p.author?.name].some((v) => v && v.toLowerCase().includes(q)))
        : posts;

    return (
        <AdminLayout>
            <Head title="Berita" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Berita</h1>
                <Button onClick={openCreate} className="h-10 text-sm">
                    <Plus className="mr-1.5 size-4" aria-hidden /> Tambah Berita
                </Button>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari judul berita…" />
            </div>

            <div className="mt-6 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="px-5 py-3.5 font-medium">Judul</th>
                            <th className="px-5 py-3.5 font-medium">Penulis</th>
                            <th className="px-5 py-3.5 font-medium">Terbit</th>
                            <th className="px-5 py-3.5 font-medium">Status</th>
                            <th className="px-5 py-3.5 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.map((p) => (
                            <tr key={p.id} className="hover:bg-muted/50">
                                <td className="max-w-[380px] px-5 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <p className="truncate font-medium">{p.title}</p>
                                        {p.is_owner && <span className="shrink-0 rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Konten Anda</span>}
                                    </div>
                                    <p className="text-[13px] text-text-muted">{p.slug}</p>
                                </td>
                                <td className="px-5 py-3.5 text-text-secondary">{p.author?.name ?? '-'}</td>
                                <td className="px-5 py-3.5 text-text-secondary">
                                    {p.published_at ? new Date(p.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                                </td>
                                <td className="px-5 py-3.5">
                                    <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${p.is_published ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'}`}>
                                        {p.is_published ? 'Terbit' : 'Draft'}
                                    </span>
                                </td>
                                <td className="px-5 py-3.5">
                                    <div className="flex gap-2">
                                        {p.can_edit && (
                                            <button type="button" onClick={() => openEdit(p)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                                                <Pencil className="size-4" />
                                            </button>
                                        )}
                                        {p.can_delete && (
                                            <ConfirmDelete title="Hapus Berita" description={`Berita "${p.title}" akan dihapus permanen.`} onConfirm={() => remove(p)}>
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
                        <DialogTitle>{editing ? 'Ubah Berita' : 'Tambah Berita'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="post-title" className="mb-1.5 block text-sm font-medium">Judul</Label>
                            <Input id="post-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                            {errors.title && <p className="mt-1 text-[13px] text-danger">{errors.title}</p>}
                        </div>
                        <div>
                            <Label htmlFor="post-excerpt" className="mb-1.5 block text-sm font-medium">Ringkasan (opsional)</Label>
                            <Textarea id="post-excerpt" rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
                            {errors.excerpt && <p className="mt-1 text-[13px] text-danger">{errors.excerpt}</p>}
                        </div>
                        <div>
                            <Label htmlFor="post-body" className="mb-1.5 block text-sm font-medium">Isi Berita</Label>
                            <Textarea id="post-body" rows={8} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
                            {errors.body && <p className="mt-1 text-[13px] text-danger">{errors.body}</p>}
                        </div>
                        <div>
                            <Label htmlFor="post-cover" className="mb-1.5 block text-sm font-medium">Gambar Sampul (opsional, maks. 5MB)</Label>
                            <Input id="post-cover" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
                            {errors.cover_image && <p className="mt-1 text-[13px] text-danger">{errors.cover_image}</p>}
                        </div>
                        <div>
                            <Label htmlFor="post-credit" className="mb-1.5 block text-sm font-medium">Kredit Gambar (opsional)</Label>
                            <Input id="post-credit" value={form.cover_credit} onChange={(e) => setForm({ ...form, cover_credit: e.target.value })} />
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