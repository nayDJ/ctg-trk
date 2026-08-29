import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Inbox,
    Tag,
    Users,
    ScrollText,
    LogOut,
    Menu,
    X,
    Newspaper,
    CalendarDays,
    Images,
    HandHelping,
    Settings2,
    Award,
    SlidersHorizontal,
    MapPin,
    FileText,
    Mail,
    FileSearch,
    PanelLeftClose,
    PanelLeftOpen,
    BarChart3,
} from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ToastProvider } from '@/components/ToastProvider';
import { ConfirmDelete } from '@/components/ui/confirm-delete';

const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Statistik', href: '/admin/statistik', icon: BarChart3 },
    { label: 'Pengaduan', href: '/admin/pengaduan', icon: Inbox },
    { label: 'Kategori', href: '/admin/kategori', icon: Tag },
    { label: 'Pesan Masuk', href: '/admin/pesan', icon: Mail },
    { label: 'Permohonan Info', href: '/admin/permohonan-info', icon: FileSearch },
    { label: 'Berita', href: '/admin/berita', icon: Newspaper },
    { label: 'Pejabat', href: '/admin/pejabat', icon: Award },
    { label: 'Slider Banner', href: '/admin/slider', icon: SlidersHorizontal },
    { label: 'Kelurahan', href: '/admin/kelurahan', icon: MapPin },
    { label: 'Dokumen PPID', href: '/admin/dokumen-ppid', icon: FileText },
    { label: 'Agenda', href: '/admin/agenda', icon: CalendarDays },
    { label: 'Galeri', href: '/admin/galeri', icon: Images },
    { label: 'Layanan', href: '/admin/layanan', icon: HandHelping },
    { label: 'Profil & Pengaturan', href: '/admin/profil-pengaturan', icon: Settings2 },
    { label: 'Manajemen Users', href: '/admin/users', icon: Users },
    { label: 'Audit Log', href: '/admin/audit-log', icon: ScrollText },
];

// DS 27: admin = sidebar + topbar + content.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { url, props } = usePage();
    const user = (props.auth as { user?: { name?: string; role?: string } } | undefined)?.user;
    const [open, setOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => {
        return localStorage.getItem('admin-sidebar-collapsed') === 'true';
    });

    const logout = () => router.post('/logout');

    const toggleSidebar = () => {
        setCollapsed(!collapsed);
        localStorage.setItem('admin-sidebar-collapsed', String(!collapsed));
    };

    const visibleNav = user?.role === 'user'
        ? navItems.filter((item) => !['/admin/pengaduan', '/admin/kategori', '/admin/pesan', '/admin/permohonan-info', '/admin/users', '/admin/statistik'].includes(item.href))
        : user?.role === 'admin'
          ? navItems.filter((item) => item.href !== '/admin/users')
          : navItems;

    const Nav = ({ isCollapsed }: { isCollapsed: boolean }) => (
        <nav className="flex-1 space-y-1 overflow-x-hidden overflow-y-auto scrollbar-none px-3 py-2" aria-label="Navigasi admin">
            {visibleNav.map((item) => {
                const active = url.startsWith(item.href);
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`group relative flex items-center gap-3 rounded-md py-2.5 text-sm transition-all duration-300 ${
                            isCollapsed ? 'justify-center px-0' : 'px-3'
                        } ${active ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-muted'}`}
                    >
                        <item.icon className="size-[18px] shrink-0" aria-hidden />
                        <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                            {item.label}
                        </span>
                        {isCollapsed && (
                            <div className="pointer-events-none absolute left-full ml-2 hidden rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white whitespace-nowrap group-hover:block z-50">
                                {item.label}
                            </div>
                        )}
                    </Link>
                );
            })}
        </nav>
    );

    return (
        <ToastProvider>
            <div className="min-h-screen bg-background">
            {/* Desktop Sidebar */}
            <motion.aside
                animate={{ width: collapsed ? 72 : 256 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="fixed inset-y-0 left-0 z-50 hidden flex-col overflow-hidden border-r border-border bg-white lg:flex"
            >
                <div className={`flex h-16 shrink-0 items-center border-b border-border transition-all duration-300 ${collapsed ? 'justify-center px-2' : 'gap-3 px-5'}`}>
                    <img src="/storage/cms/logo-trk.png" alt="Logo Kecamatan Tarakan Tengah" className="h-8 w-auto shrink-0" />
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.div
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: 1, width: 'auto' }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden leading-tight"
                            >
                                <p className="text-sm font-semibold whitespace-nowrap">Tarakan Tengah</p>
                                <p className="text-[12px] text-text-muted whitespace-nowrap">Admin Panel</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                <Nav isCollapsed={collapsed} />
                <div className="border-t border-border p-3">
                    <ConfirmDelete title="Keluar dari akun?" description="Anda akan keluar dari sesi ini dan kembali ke halaman login." confirmLabel="Keluar" onConfirm={logout}>
                        <button
                            type="button"
                            className={`flex w-full items-center gap-3 rounded-md py-2.5 text-sm text-text-secondary hover:bg-muted transition-all duration-300 ${
                                collapsed ? 'justify-center px-0' : 'px-3'
                            }`}
                        >
                            <LogOut className="size-[18px] shrink-0" aria-hidden />
                            <span className={`whitespace-nowrap overflow-hidden transition-all duration-300 ${collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
                                Keluar
                            </span>
                        </button>
                    </ConfirmDelete>
                </div>
            </motion.aside>

            {/* Content Area */}
            <motion.div
                animate={{ paddingLeft: collapsed ? 72 : 256 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
                className="lg:pl-0"
            >
                <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button type="button" className="lg:hidden inline-flex size-10 items-center justify-center rounded-md hover:bg-muted" onClick={() => setOpen(!open)} aria-label="Buka menu">
                            {open ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                        <button type="button" onClick={toggleSidebar} className="hidden lg:inline-flex size-10 items-center justify-center rounded-md text-text-secondary hover:bg-muted" aria-label={collapsed ? 'Perbesar sidebar' : 'Perkecil sidebar'}>
                            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
                        </button>
                        <p className="hidden text-sm text-text-muted lg:block">Sistem Informasi & Layanan — Kecamatan Tarakan Tengah</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-[13px] font-semibold text-white">
                            {(user?.name ?? 'A').charAt(0).toUpperCase()}
                        </span>
                        <span className="text-sm font-medium">{user?.name}</span>
                    </div>
                </header>

                {/* Mobile Drawer */}
                {open && (
                    <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setOpen(false)} aria-hidden>
                        <aside className="h-full w-64 border-r border-border bg-white pt-16" onClick={(e) => e.stopPropagation()}>
                            <Nav isCollapsed={false} />
                        </aside>
                    </div>
                )}

                <AnimatePresence mode="wait">
                    <motion.main
                        key={url}
                        className="p-4 lg:p-8"
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.98 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                        {children}
                    </motion.main>
                </AnimatePresence>
            </motion.div>
        </div>
        </ToastProvider>
    );
}
