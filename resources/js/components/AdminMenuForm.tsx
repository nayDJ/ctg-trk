import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ToastProvider';

interface MenuData {
    id: number;
    label: string;
    href: string;
    icon: string | null;
    parent_id: number | null;
    context: string;
    sort_order: number;
    is_active: boolean;
    visibility: string[] | null;
}

interface AdminMenuFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    editing: MenuData | null;
    allMenus: MenuData[];
    defaultContext?: string;
}

const ROLES = [
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'user', label: 'User' },
];

export default function AdminMenuForm({ open, onOpenChange, editing, allMenus, defaultContext = 'admin' }: AdminMenuFormProps) {
    const [form, setForm] = useState(() => getInitialForm(editing));
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const handleOpen = (nextOpen: boolean) => {
        if (nextOpen) {
            setForm(getInitialForm(editing, defaultContext));
            setErrors({});
        }
        onOpenChange(nextOpen);
    };

    const save = () => {
        setProcessing(true);
        setErrors({});
        const url = editing ? `/admin/menus/${editing.id}/update` : '/admin/menus';
        router.post(url, form, {
            onError: (err) => setErrors(err),
            onSuccess: () => {
                onOpenChange(false);
                toast.add({ type: 'success', description: editing ? 'Menu diperbarui.' : 'Menu ditambahkan.' });
            },
            onFinish: () => setProcessing(false),
        });
    };

    const toggleVisibility = (role: string) => {
        const current = form.visibility ?? [];
        const next = current.includes(role) ? current.filter((r) => r !== role) : [...current, role];
        setForm({ ...form, visibility: next.length > 0 ? next : null });
    };

    const parentOptions = allMenus.filter((m) => m.id !== editing?.id && !m.parent_id);

    return (
        <Dialog open={open} onOpenChange={handleOpen}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{editing ? 'Ubah Menu' : 'Tambah Menu'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label htmlFor="menu-label" className="mb-1.5 block text-sm font-medium">Label *</Label>
                        <Input id="menu-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
                        {errors.label && <p className="mt-1 text-[13px] text-danger">{errors.label}</p>}
                    </div>
                    <div>
                        <Label htmlFor="menu-href" className="mb-1.5 block text-sm font-medium">Link (href) *</Label>
                        <Input id="menu-href" value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} placeholder="/admin/dashboard" />
                        {errors.href && <p className="mt-1 text-[13px] text-danger">{errors.href}</p>}
                    </div>
                    <div>
                        <Label htmlFor="menu-icon" className="mb-1.5 block text-sm font-medium">Icon (opsional)</Label>
                        <Input id="menu-icon" value={form.icon ?? ''} onChange={(e) => setForm({ ...form, icon: e.target.value || null })} placeholder="LayoutDashboard" />
                        {errors.icon && <p className="mt-1 text-[13px] text-danger">{errors.icon}</p>}
                    </div>
                    <div>
                        <Label className="mb-1.5 block text-sm font-medium">Menu Induk</Label>
                        <Select value={form.parent_id?.toString() ?? 'none'} onValueChange={(v) => setForm({ ...form, parent_id: v === 'none' ? null : Number(v) })}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Tidak ada (menu utama)" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Tidak ada (menu utama)</SelectItem>
                                {parentOptions.map((m) => (
                                    <SelectItem key={m.id} value={m.id.toString()}>{m.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label htmlFor="menu-sort" className="mb-1.5 block text-sm font-medium">Urutan</Label>
                        <Input id="menu-sort" type="number" min={0} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className="w-24" />
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="size-4 accent-primary" />
                        Aktif
                    </label>
                    <div>
                        <Label className="mb-1.5 block text-sm font-medium">Visibilitas (siapa yang bisa lihat)</Label>
                        <div className="flex flex-wrap gap-3">
                            {ROLES.map((r) => (
                                <label key={r.value} className="flex items-center gap-1.5 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={form.visibility === null || form.visibility.includes(r.value)}
                                        onChange={() => toggleVisibility(r.value)}
                                        className="size-4 accent-primary"
                                    />
                                    {r.label}
                                </label>
                            ))}
                        </div>
                        {errors.visibility && <p className="mt-1 text-[13px] text-danger">{errors.visibility}</p>}
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
                    <Button onClick={save} disabled={processing}>{processing ? 'Menyimpan…' : 'Simpan'}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function getInitialForm(editing: MenuData | null, defaultContext: string = 'admin') {
    if (!editing) return { label: '', href: '', icon: null as string | null, context: defaultContext, parent_id: null as number | null, sort_order: 0, is_active: true, visibility: null as string[] | null };
    return { label: editing.label, href: editing.href, icon: editing.icon, context: editing.context, parent_id: editing.parent_id, sort_order: editing.sort_order, is_active: editing.is_active, visibility: editing.visibility };
}
