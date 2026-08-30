import { Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface Crumb {
    label: string;
    href?: string;
}

const profileSections: Record<string, string> = {
    'visi-misi': 'Visi & Misi',
    'struktur-organisasi': 'Struktur Organisasi',
    kelurahan: 'Kelurahan',
};

const informasiSections: Record<string, string> = {
    berita: 'Berita',
    agenda: 'Agenda',
    galeri: 'Galeri',
    dokumen: 'Dokumen Publik',
};

const home = { label: 'Beranda', href: '/' };

function trailFor(url: string): Crumb[] {
    if (url.startsWith('/profil')) {
        const sec = url.split('/')[2];
        return sec && profileSections[sec]
            ? [home, { label: 'Profil', href: '/profil' }, { label: profileSections[sec] }]
            : [home, { label: 'Profil' }];
    }
    if (url.startsWith('/layanan')) {
        const slug = url.split('/')[2];
        return slug
            ? [home, { label: 'Layanan', href: '/layanan' }, { label: decodeURIComponent(slug) }]
            : [home, { label: 'Layanan' }];
    }
    if (url.startsWith('/informasi')) {
        const sec = url.split('/')[2];
        if (sec && informasiSections[sec]) {
            const item = { label: informasiSections[sec], href: `/informasi/${sec}` };
            const slug = url.split('/')[3];
            return slug
                ? [home, { label: 'Informasi', href: '/informasi' }, item, { label: decodeURIComponent(slug) }]
                : [home, { label: 'Informasi', href: '/informasi' }, { label: informasiSections[sec] }];
        }
        return [home, { label: 'Informasi' }];
    }
    if (url.startsWith('/pengaduan')) {
        const sub = url.split('/')[2];
        if (sub === 'cek') return [home, { label: 'Pengaduan' }, { label: 'Cek Status' }];
        return [home, { label: 'Pengaduan' }];
    }
    if (url.startsWith('/permohonan-info')) {
        const sub = url.split('/')[2];
        if (sub === 'cek') return [home, { label: 'Permohonan Info', href: '/permohonan-info' }, { label: 'Cek Status' }];
        return [home, { label: 'Permohonan Info', href: '/permohonan-info' }];
    }
    const singles: Record<string, string> = {
        '/kontak': 'Kontak',
        '/formulir': 'Formulir',
        '/ppid': 'PPID',
        '/privasi': 'Privasi',
        '/sp4n': 'SP4N-LAPOR',
    };
    if (singles[url]) return [home, { label: singles[url] }];
    return [home];
}

export default function BackNav() {
    const { url } = usePage();
    const prev = useRef<string | null>(null);

    useEffect(() => {
        prev.current = sessionStorage.getItem('ctg.prev');
        sessionStorage.setItem('ctg.prev', window.location.pathname);
    }, [url]);

    if (url.split('?')[0] === '/') return null;

    const goBack = () => {
        if (prev.current) {
            window.history.back();
        } else {
            router.visit('/');
        }
    };

    const trail = trailFor(url);

    return (
        <div className="mx-auto max-w-[1200px] px-6 pt-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                    <ArrowLeft className="size-4" aria-hidden /> Kembali
                </button>
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-text-muted">
                    {trail.map((c, i) => (
                        <span key={i} className="flex items-center gap-1.5">
                            {i > 0 && <span aria-hidden>/</span>}
                            {c.href ? (
                                <Link href={c.href} className="transition-colors hover:text-primary">
                                    {c.label}
                                </Link>
                            ) : (
                                <span className="text-foreground">{c.label}</span>
                            )}
                        </span>
                    ))}
                </nav>
            </div>
        </div>
    );
}