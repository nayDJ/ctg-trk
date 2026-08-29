import { Link, router, usePage } from '@inertiajs/react';
import { Menu, X, Search, ChevronDown, ChevronRight } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import BackNav from '@/components/BackNav';
import { Input } from '@/components/ui/input';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPopup,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';

interface NavChild {
    label: string;
    href: string;
    children?: NavChild[];
}

interface NavItem {
    label: string;
    href: string;
    exact?: boolean;
    children?: NavChild[];
}

// Helper component: Grandchild dropdown button
function GrandchildDropdownButton({
    child,
    isActive,
    isOpen,
    onClick,
    buttonRef,
}: {
    child: NavChild;
    isActive: boolean;
    isOpen: boolean;
    onClick: () => void;
    buttonRef?: React.RefObject<HTMLButtonElement>;
}) {
    return (
        <button
            type="button"
            data-grandchild-trigger={child.href}
            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors ${
                isActive ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-muted hover:text-primary'
            }`}
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
        >
            {child.label}
            <ChevronRight
                className={`ml-3 size-4 transition-transform ${isOpen ? 'rotate-90' : ''}`}
                aria-hidden
            />
        </button>
    );
}

// Helper component: Grandchild Portal with positioning
function GrandchildPortal({
    child,
    url,
    buttonRef,
    closeTimer,
    setCloseTimer,
    setOpenGrandChild,
}: {
    child: NavChild;
    url: string;
    buttonRef?: React.RefObject<HTMLButtonElement>;
    closeTimer: NodeJS.Timeout | null;
    setCloseTimer: (timer: NodeJS.Timeout | null) => void;
    setOpenGrandChild: (href: string | null) => void;
}) {
    const portalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let raf: number;
        const updatePosition = () => {
            if (!portalRef.current) return;
            const button = document.querySelector(`button[data-grandchild-trigger="${child.href}"]`) as HTMLButtonElement;
            if (button) {
                const rect = button.getBoundingClientRect();
                portalRef.current.style.left = `${rect.right + 8}px`;
                portalRef.current.style.top = `${rect.top}px`;
            }
        };
        const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(updatePosition); };
        updatePosition();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [child.href]);

    return ReactDOM.createPortal(
        <div
            ref={portalRef}
            className="fixed min-w-[220px] max-h-[400px] overflow-y-auto rounded-[10px] border border-border bg-surface p-1.5 shadow-lg z-50"
            onMouseEnter={() => {
                // Cancel close timer if mouse enters portal
                if (closeTimer) {
                    clearTimeout(closeTimer);
                    setCloseTimer(null);
                }
            }}
            onMouseLeave={() => {
                // Close dropdown when mouse leaves portal
                setOpenGrandChild(null);
            }}
        >
            {child.children?.map((grand) => (
                <NavigationMenuLink
                    key={grand.href}
                    render={
                        <Link
                            href={grand.href}
                            className={`block rounded-md px-3 py-2 text-[14px] transition-colors ${
                                url.startsWith(grand.href.split('#')[0])
                                    ? 'bg-primary-light font-medium text-primary'
                                    : 'text-text-secondary hover:bg-muted hover:text-primary'
                            }`}
                        />
                    }
                >
                    {grand.label}
                </NavigationMenuLink>
            ))}
        </div>,
        document.body
    );
}

export default function PublicLayout({ children, hideNav = false }: { children: React.ReactNode; hideNav?: boolean }) {
    const { url, props } = usePage();
    const [open, setOpen] = useState(false);
    const [openSection, setOpenSection] = useState<string | null>(null);
    const [openChild, setOpenChild] = useState<string | null>(null);
    const [openGrandChild, setOpenGrandChild] = useState<string | null>(null);
    const [closeTimer, setCloseTimer] = useState<NodeJS.Timeout | null>(null);
    const [query, setQuery] = useState('');
    const user = (props.auth as { user?: { id?: number } } | undefined)?.user;
    const services = ((props.services ?? []) as { id: number; name: string; slug: string }[]);

    const navItems: NavItem[] = [
        { label: 'Beranda', href: '/', exact: true },
        {
            label: 'Profil',
            href: '/profil',
            children: [
                { label: 'Tentang Kami', href: '/profil' },
                { label: 'Visi & Misi', href: '/profil/visi-misi' },
                { label: 'Struktur Organisasi', href: '/profil/struktur-organisasi' },
                { label: 'Kelurahan', href: '/profil/kelurahan' },
            ],
        },
        {
            label: 'Layanan',
            href: '/layanan',
            children: [
                {
                    label: 'Info Layanan',
                    href: '/layanan',
                    children: [
                        ...services.map((s) => ({ label: s.name, href: `/layanan/${s.slug}` })),
                    ],
                },
                { label: 'Download Formulir', href: '/formulir' },
            ],
        },
        {
            label: 'Informasi',
            href: '/informasi',
            children: [
                { label: 'Berita', href: '/informasi/berita' },
                { label: 'Agenda', href: '/informasi/agenda' },
                { label: 'Galeri', href: '/informasi/galeri' },
            ],
        },
        {
            label: 'PPID',
            href: '/ppid',
            children: [
                { label: 'Profil PPID', href: '/ppid' },
                { label: 'Dokumen Publik', href: '/ppid/dokumen' },
                { label: 'Permohonan Info', href: '/permohonan-info' },
            ],
        },
        { label: 'SP4N-LAPOR', href: '/sp4n' },
        { label: 'Kontak Kami', href: '/kontak' },
    ];

    const active = (item: NavItem) =>
        item.exact
            ? url === item.href
            : url.startsWith(item.href.split('#')[0]) || (item.children ?? []).some((c) => url.startsWith(c.href.split('#')[0]));

    const isChildActive = (child: NavChild) => url === child.href;

    const toggleSection = (label: string) => setOpenSection(openSection === label ? null : label);

    const submitSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        router.visit('/informasi/berita', { data: { q: query.trim() }, preserveScroll: true });
    };

    return (
        <div className="flex min-h-screen flex-col bg-background text-on-surface font-body-md antialiased">
            <AnimatePresence>
            {!hideNav && (
            <motion.header
                key="navbar"
                initial={{ y: -64, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="sticky top-0 z-50 w-full border-b border-border bg-surface shadow-sm"
            >
                <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
                    <Link href="/" className="flex items-center gap-2 font-h3 text-h3 font-bold text-primary" onClick={() => setOpen(false)}>
                        <img src="/storage/cms/logo-trk.png" alt="Logo Kecamatan Tarakan Tengah" className="h-9 w-auto" />
                        Tarakan Tengah
                    </Link>

                    <NavigationMenu
                        className="hidden md:flex"
                        closeDelay={300}
                        onValueChange={(_v, details) => {
                            if (openGrandChild) {
                                details.isCanceled = true;
                            }
                        }}
                    >
                        <NavigationMenuList>
                            {navItems.map((item) =>
                                item.children ? (
                                    <NavigationMenuItem key={item.label}>
                                        <NavigationMenuTrigger
                                            className={active(item) ? 'border-b-2 border-primary text-primary' : ''}
                                        >
                                            {item.label}
                                        </NavigationMenuTrigger>
                                        <NavigationMenuContent>
                                            <ul className="grid gap-2 w-max md:w-[400px] lg:w-[500px]">
                                                 {item.children.map((child) =>
                                                      child.children ? (
                                                           <li
                                                                key={child.href}
                                                                className="relative"
                                                                onMouseEnter={() => {
                                                                    if (closeTimer) {
                                                                        clearTimeout(closeTimer);
                                                                        setCloseTimer(null);
                                                                    }
                                                                    setOpenGrandChild(child.href);
                                                                }}
                                                                onMouseLeave={() => {
                                                                    const timer = setTimeout(() => {
                                                                        setOpenGrandChild(null);
                                                                    }, 300);
                                                                    setCloseTimer(timer);
                                                                }}
                                                            >
                                                               <GrandchildDropdownButton
                                                                   child={child}
                                                                   isActive={isChildActive(child)}
                                                                   isOpen={openGrandChild === child.href}
                                                                   onClick={() => {
                                                                       setOpenGrandChild(openGrandChild === child.href ? null : child.href);
                                                                   }}
                                                                   buttonRef={undefined}
                                                               />
                                                                {openGrandChild === child.href && (
                                                                    <GrandchildPortal
                                                                        child={child}
                                                                        url={url}
                                                                        buttonRef={undefined}
                                                                        closeTimer={closeTimer}
                                                                        setCloseTimer={setCloseTimer}
                                                                        setOpenGrandChild={setOpenGrandChild}
                                                                    />
                                                                )}
                                                           </li>
                                                     ) : (
                                                        <li key={child.href}>
                                                            <NavigationMenuLink
                                                                render={
                                                                    <Link
                                                                        href={child.href}
                                                                        className={`block rounded-md px-3 py-2 text-[14px] transition-colors ${
                                                                            isChildActive(child)
                                                                                ? 'bg-primary-light font-medium text-primary'
                                                                                : 'text-text-secondary hover:bg-muted hover:text-primary'
                                                                        }`}
                                                                    />
                                                                }
                                                            >
                                                                {child.label}
                                                            </NavigationMenuLink>
                                                        </li>
                                                    )
                                                )}
                                            </ul>
                                        </NavigationMenuContent>
                                    </NavigationMenuItem>
                                ) : (
                                    <NavigationMenuItem key={item.label}>
                                        <NavigationMenuLink
                                            render={
                                                <Link
                                                    href={item.href}
                                                    className={cn(
                                                        navigationMenuTriggerStyle(),
                                                        active(item) ? 'border-b-2 border-primary text-primary' : ''
                                                    )}
                                                />
                                            }
                                        >
                                            {item.label}
                                        </NavigationMenuLink>
                                    </NavigationMenuItem>
                                )
                            )}
                        </NavigationMenuList>
                        <NavigationMenuPositioner>
                            <NavigationMenuPopup />
                        </NavigationMenuPositioner>
                    </NavigationMenu>

                    <div className="flex items-center gap-4">
                        <form onSubmit={submitSearch} className="hidden sm:flex items-center" role="search">
                            <div className="relative">
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" aria-hidden />
                                <Input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Cari berita..."
                                    aria-label="Cari berita"
                                    className="h-8 w-32 pl-8 text-sm focus-visible:w-48 transition-all duration-300"
                                />
                            </div>
                        </form>
                        {user && (
                            <Link
                                href="/admin"
                                className="rounded bg-primary px-4 py-2 font-small text-small font-medium text-on-primary transition-colors duration-200 hover:bg-primary-container"
                            >
                                Panel Admin
                            </Link>
                        )}
                        <button
                            type="button"
                            className="inline-flex size-10 items-center justify-center rounded-md hover:bg-muted md:hidden"
                            onClick={() => setOpen(!open)}
                            aria-expanded={open}
                            aria-label={open ? 'Tutup menu' : 'Buka menu'}
                        >
                            {open ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>
                </div>

                {open && (
                    <nav className="border-t border-border bg-surface md:hidden" aria-label="Navigasi mobile">
                        <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-6 py-3">
                            {navItems.map((item) =>
                                item.children ? (
                                    <div key={item.label}>
                                        <button
                                            type="button"
                                            onClick={() => toggleSection(item.label)}
                                            aria-expanded={openSection === item.label}
                                            className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-[15px] ${
                                                active(item) ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-muted'
                                            }`}
                                        >
                                            <span>{item.label}</span>
                                            <ChevronDown
                                                className={`size-4 transition-transform ${openSection === item.label ? 'rotate-180' : ''}`}
                                                aria-hidden
                                            />
                                        </button>
                                        {openSection === item.label && (
                                    <div className="ml-3 border-l border-border pl-3">
                                        {item.children.map((child) =>
                                            child.children ? (
                                                <div key={child.href}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setOpenChild(openChild === child.label ? null : child.label)}
                                                        aria-expanded={openChild === child.label}
                                                        className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-[14px] ${
                                                            isChildActive(child)
                                                                ? 'font-medium text-primary'
                                                                : 'text-text-secondary hover:bg-muted'
                                                        }`}
                                                    >
                                                        <span>{child.label}</span>
                                                        <ChevronDown
                                                            className={`size-4 transition-transform ${openChild === child.label ? 'rotate-180' : ''}`}
                                                            aria-hidden
                                                        />
                                                    </button>
                                                    {openChild === child.label && (
                                                        <div className="ml-3 border-l border-border pl-3">
                                                            <Link
                                                                href={child.href}
                                                                onClick={() => setOpen(false)}
                                                                className={`block rounded-md px-3 py-2 text-[14px] ${
                                                                    url === child.href ? 'font-medium text-primary' : 'text-text-secondary hover:bg-muted'
                                                                }`}
                                                            >
                                                                Semua Layanan
                                                            </Link>
                                                            {child.children.map((grand) => (
                                                                <Link
                                                                    key={grand.href}
                                                                    href={grand.href}
                                                                    onClick={() => setOpen(false)}
                                                                    className={`block rounded-md px-3 py-2 text-[14px] ${
                                                                        url.startsWith(grand.href.split('#')[0])
                                                                            ? 'font-medium text-primary'
                                                                            : 'text-text-secondary hover:bg-muted'
                                                                    }`}
                                                                >
                                                                    {grand.label}
                                                                </Link>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <Link
                                                    key={child.href}
                                                    href={child.href}
                                                    onClick={() => setOpen(false)}
                                                    className={`block rounded-md px-3 py-2 text-[14px] ${
                                                        isChildActive(child)
                                                            ? 'font-medium text-primary'
                                                            : 'text-text-secondary hover:bg-muted'
                                                    }`}
                                                >
                                                    {child.label}
                                                </Link>
                                            )
                                        )}
                                    </div>
                                        )}
                                    </div>
                                ) : (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        className={`rounded-md px-3 py-2.5 text-[15px] ${
                                            active(item) ? 'bg-primary-light font-medium text-primary' : 'text-text-secondary hover:bg-muted'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                )
                            )}
                        </div>
                    </nav>
                )}
            </motion.header>
            )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                <motion.main
                    key={url}
                    className="flex-grow"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                    <BackNav />
                    {children}
                </motion.main>
            </AnimatePresence>

            <footer className="mt-auto w-full border-t border-border bg-surface-container-lowest">
                <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 py-8 md:flex-row">
                    <div className="text-center md:text-left">
                      <a href="https://tarakankota.go.id/" target="_blank" rel="noopener noreferrer" className="mb-1 block font-h4 text-h4 font-bold text-primary hover:underline">Pemerintah Kota Tarakan</a>
                        <p className="font-small text-small text-on-surface-variant">
                            © 2026 Kecamatan Tarakan Tengah. Semua Hak Dilindungi.
                        </p>  
                    </div>
                    <nav className="flex flex-wrap justify-center gap-6 font-small text-small" aria-label="Navigasi footer">
                        <Link className="text-text-muted transition-all duration-200 hover:text-text-main hover:underline" href="/kontak">
                            Kontak Kami
                        </Link>
                        <Link className="text-text-muted transition-all duration-200 hover:text-text-main hover:underline" href="/privasi">
                            Kebijakan Privasi
                        </Link>
                        <Link className="text-text-muted transition-all duration-200 hover:text-text-main hover:underline" href="/profil">
                            Profil
                        </Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}