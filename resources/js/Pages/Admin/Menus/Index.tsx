import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { Pencil, Plus, Trash2, GripVertical } from 'lucide-react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AdminLayout from '@/Layouts/AdminLayout';
import AdminSearch from '@/components/AdminSearch';
import AdminMenuForm from '@/components/AdminMenuForm';
import { toast } from '@/components/ToastProvider';
import { Button } from '@/components/ui/button';
import { ConfirmDelete } from '@/components/ui/confirm-delete';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
    children: MenuData[];
}

const ROLE_LABELS: Record<string, string> = {
    super_admin: 'Super Admin',
    admin: 'Admin',
    user: 'User',
};

function SortableRow({
    item,
    depth,
    onEdit,
    onDelete,
    onToggle,
}: {
    item: MenuData;
    depth: number;
    onEdit: (m: MenuData) => void;
    onDelete: (m: MenuData) => void;
    onToggle: (m: MenuData) => void;
}) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : undefined,
    };

    return (
        <>
            <tr ref={setNodeRef} style={style} className="hover:bg-muted/50">
                <td className="px-3 py-3.5">
                    <button type="button" className="cursor-grab text-text-muted hover:text-text-secondary active:cursor-grabbing" {...attributes} {...listeners}>
                        <GripVertical className="size-4" />
                    </button>
                </td>
                <td className="px-5 py-3.5 font-medium" style={{ paddingLeft: `${20 + depth * 24}px` }}>
                    {item.label}
                </td>
                <td className="px-5 py-3.5 font-mono text-[13px] text-text-secondary">{item.href}</td>
                <td className="px-5 py-3.5">
                    <button
                        type="button"
                        onClick={() => onToggle(item)}
                        className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${
                            item.is_active ? 'bg-success-bg text-success' : 'bg-[#EEF0EF] text-text-muted'
                        }`}
                    >
                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                    </button>
                </td>
                <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                        {item.visibility === null ? (
                            <span className="rounded-full bg-primary-light px-2 py-0.5 text-[11px] font-medium text-primary">Semua</span>
                        ) : (
                            item.visibility.map((r) => (
                                <span key={r} className="rounded-full bg-[#EEF0EF] px-2 py-0.5 text-[11px] font-medium text-text-muted">
                                    {ROLE_LABELS[r] ?? r}
                                </span>
                            ))
                        )}
                    </div>
                </td>
                <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                        <button type="button" onClick={() => onEdit(item)} className="text-text-secondary hover:text-primary" aria-label="Ubah">
                            <Pencil className="size-4" />
                        </button>
                        <ConfirmDelete title="Hapus Menu" description={`Menu "${item.label}" dan semua sub-menu akan dihapus permanen.`} onConfirm={() => onDelete(item)}>
                            <button type="button" className="text-text-secondary hover:text-danger" aria-label="Hapus">
                                <Trash2 className="size-4" />
                            </button>
                        </ConfirmDelete>
                    </div>
                </td>
            </tr>
            {item.children?.map((child) => (
                <SortableRow key={child.id} item={child} depth={depth + 1} onEdit={onEdit} onDelete={onDelete} onToggle={onToggle} />
            ))}
        </>
    );
}

function MenuTable({
    items,
    context,
    search,
    onOpenCreate,
    sensors,
}: {
    items: MenuData[];
    context: string;
    search: string;
    onOpenCreate: (ctx: string) => void;
    sensors: ReturnType<typeof useSensors>;
}) {
    const [editing, setEditing] = useState<MenuData | null>(null);
    const [formOpen, setFormOpen] = useState(false);

    const flatten = (arr: MenuData[]): MenuData[] => arr.flatMap((m) => [m, ...flatten(m.children ?? [])]);
    const allFlat = flatten(items);

    const openEdit = (m: MenuData) => { setEditing(m); setFormOpen(true); };

    const remove = (m: MenuData) => {
        router.post(`/admin/menus/${m.id}/destroy`, {}, { preserveScroll: true, onSuccess: () => toast.add({ type: 'success', description: 'Menu dihapus.' }) });
    };

    const toggleActive = (m: MenuData) => {
        router.post(`/admin/menus/${m.id}/toggle`, {}, { only: ['adminMenus', 'publicMenus'], preserveScroll: true });
    };

    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const flatIds = allFlat.map((m) => m.id);
        const oldIndex = flatIds.indexOf(active.id);
        const newIndex = flatIds.indexOf(over.id);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(allFlat, oldIndex, newIndex);
        const payload = reordered.map((m, i) => ({ id: m.id, sort_order: i, parent_id: m.parent_id }));

        router.post('/admin/menus/reorder', { items: payload }, { only: ['adminMenus', 'publicMenus'], preserveScroll: true });
    };

    const q = search.trim().toLowerCase();
    const filtered = q
        ? items.filter((m) => {
            const flat = flatten([m]);
            return flat.some((item) => item.label.toLowerCase().includes(q) || item.href.toLowerCase().includes(q));
        })
        : items;

    return (
        <>
            <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#EEF0EF] px-2.5 py-0.5 text-[13px] font-medium text-text-muted">{items.length} menu</span>
                <Button onClick={() => onOpenCreate(context)} className="h-8 text-xs">
                    <Plus className="mr-1 size-3.5" aria-hidden /> Tambah Menu
                </Button>
            </div>
            <div className="mt-4 overflow-x-auto rounded-[12px] border border-border bg-white">
                <table className="w-full min-w-[580px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-border text-[13px] text-text-muted">
                            <th className="w-10 px-3 py-3 font-medium"></th>
                            <th className="px-5 py-3 font-medium">Label</th>
                            <th className="px-5 py-3 font-medium">Link</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            {context === 'admin' && <th className="px-5 py-3 font-medium">Visibilitas</th>}
                            <th className="px-5 py-3 font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.length > 0 ? (
                            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                <SortableContext items={allFlat.map((m) => m.id)} strategy={verticalListSortingStrategy}>
                                    {filtered.map((m) => (
                                        <SortableRow key={m.id} item={m} depth={0} onEdit={openEdit} onDelete={remove} onToggle={toggleActive} />
                                    ))}
                                </SortableContext>
                            </DndContext>
                        ) : (
                            <tr>
                                <td colSpan={context === 'admin' ? 6 : 5} className="px-5 py-10 text-center text-text-muted">
                                    Tidak ada data{search.trim() ? ` untuk "${search.trim()}"` : ''}.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <AdminMenuForm open={formOpen} onOpenChange={setFormOpen} editing={editing} allMenus={allFlat} defaultContext={context} />
        </>
    );
}

export default function MenusIndex({ adminMenus, publicMenus }: { adminMenus: MenuData[]; publicMenus: MenuData[] }) {
    const [search, setSearch] = useState('');
    const [formOpen, setFormOpen] = useState(false);
    const [defaultContext, setDefaultContext] = useState('admin');
    const adminSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
    const publicSensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    const openCreate = (ctx: string) => {
        setDefaultContext(ctx);
        setFormOpen(true);
    };

    return (
        <AdminLayout>
            <Head title="Manajemen Menu" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Manajemen Menu</h1>
            </div>

            <div className="mt-4">
                <AdminSearch value={search} onChange={setSearch} placeholder="Cari menu…" />
            </div>

            <Tabs defaultValue="admin" className="mt-6">
                <TabsList className="group-data-horizontal/tabs:h-10 gap-1 rounded-xl border border-border bg-surface-container-low p-1">
                    <TabsTrigger value="admin" className="h-full px-6 data-active:bg-white data-active:text-primary data-active:shadow-sm dark:data-active:bg-white dark:data-active:text-primary">
                        Menu Sidebar Admin
                    </TabsTrigger>
                    <TabsTrigger value="public" className="h-full px-6 data-active:bg-white data-active:text-primary data-active:shadow-sm dark:data-active:bg-white dark:data-active:text-primary">
                        Menu Navigasi Publik
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="admin" className="mt-4">
                    <MenuTable items={adminMenus} context="admin" search={search} onOpenCreate={openCreate} sensors={adminSensors} />
                </TabsContent>
                <TabsContent value="public" className="mt-4">
                    <MenuTable items={publicMenus} context="public" search={search} onOpenCreate={openCreate} sensors={publicSensors} />
                </TabsContent>
            </Tabs>

            <AdminMenuForm open={formOpen} onOpenChange={setFormOpen} editing={null} allMenus={[]} defaultContext={defaultContext} />
        </AdminLayout>
    );
}
