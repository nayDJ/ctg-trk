import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useScroll, useTransform } from 'framer-motion';
import {
    ArrowRight,
    BadgeCheck,
    Building,
    CheckCircle2,
    ChevronRight,
    Clock,
    Eye,
    FileText,
    Flag,
    Gavel,
    HomeIcon,
    MapPin,
    Megaphone,
    MessagesSquare,
    Phone,
    ShieldCheck,
    Store,
    Users,
    UserRound,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import ImageAccordion from '@/components/ImageAccordion';
import MasonryGrid from '@/components/ui/masonry-grid';
import InfiniteGrid from '@/components/ui/infinite-grid';

interface Stats {
    jumlah_warga: string;
    jumlah_rt: string;
    jumlah_kk: string;
}

interface ServiceItem {
    name: string;
    slug: string;
    description: string;
}

interface Profile {
    tentang: string;
    tentang_img: string | null;
    visi: string;
    misi: string;
    maklumat: string;
    nama_camat: string;
    struktur_organisasi_img: string | null;
    Struktur_Tarakan_Tengah: string | null;
    kelurahan_count: number;
}

interface Contact {
    alamat: string;
    telepon: string;
    email: string;
    jam_layanan: string;
    maps_embed_url: string;
}

interface SliderItem {
    title: string | null;
    image: string;
    link_url: string | null;
}

interface OfficialItem {
    name: string;
    position: string;
    photo: string | null;
}

interface VillageItem {
    name: string;
    leader_name: string | null;
    description: string | null;
    photo: string | null;
}

interface CompletedComplaint {
    title: string;
    description: string | null;
    location: string | null;
    image: string;
}

interface VisitorStats {
    online: number;
    today: number;
    total: number;
}

function TypingText({ text, className }: { text: string; className?: string }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const [displayed, setDisplayed] = useState('');

    useEffect(() => {
        if (!isInView) return;
        let i = 0;
        const timer = setInterval(() => {
            setDisplayed(text.slice(0, i + 1));
            i++;
            if (i >= text.length) clearInterval(timer);
        }, 70);
        return () => clearInterval(timer);
    }, [isInView, text]);

    return (
        <span ref={ref} className={className}>
            {displayed}
            {isInView && displayed.length < text.length && (
                <span className="animate-pulse">|</span>
            )}
        </span>
    );
}

function AnimatedCounter({ target }: { target: string }) {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, amount: 0.5 });
    const count = useMotionValue(0);
    const display = useTransform(count, (v) => Math.round(v).toLocaleString('id-ID'));
    const numericTarget = parseFloat(target.replace(/\./g, '')) || 0;

    useEffect(() => {
        if (isInView) {
            animate(count, numericTarget, { duration: 1.5, ease: 'easeOut' });
        }
    }, [isInView, count, numericTarget]);

    return <motion.span ref={ref}>{display}</motion.span>;
}

// Landing page sesuai mockup desain (Material Design 3 tokens)
export default function Home({
    population_stats,
    visitor_stats,
    featured_services,
    sliders,
    officials,
    villages,
    completed_complaints,
    profile,
    contact,
}: {
    population_stats: Stats;
    visitor_stats: VisitorStats;
    featured_services: ServiceItem[];
    sliders: SliderItem[];
    officials: OfficialItem[];
    villages: VillageItem[];
    completed_complaints: CompletedComplaint[];
    profile: Profile;
    contact: Contact;
}) {
    const serviceIcons = [FileText, Store, MessagesSquare];
    const serviceCta = ['Persyaratan & Alur', 'Daftar Sekarang', 'Buat Laporan'];
    const tentangParagraphs = profile.tentang.split('\n\n').filter(Boolean);
    const misiItems = profile.misi.split('\n').filter(Boolean);
    const [slide, setSlide] = useState(0);
    const [showSplash, setShowSplash] = useState(() => {
        if (typeof window !== 'undefined') {
            return new URLSearchParams(window.location.search).get('splash') === '1';
        }
        return false;
    });
    const heroRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: heroRef,
        offset: ["start start", "end start"]
    });
    const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);

    const heroBlobs = [
        'animate-blob absolute -top-24 right-0 size-[420px] rounded-full bg-primary-light/50 blur-3xl',
        'animate-blob animate-blob-delay-1 absolute -bottom-[120px] right-1/4 size-[360px] rounded-full bg-info-bg/60 blur-3xl',
        'animate-blob animate-blob-delay-2 absolute left-[-140px] top-1/3 size-[300px] rounded-full bg-primary-container/40 blur-3xl',
    ];

    useEffect(() => {
        if (sliders.length < 2) return;
        const timer = setInterval(() => setSlide((i) => (i + 1) % sliders.length), 6000);
        return () => clearInterval(timer);
    }, [sliders.length]);

    useEffect(() => {
        if (!showSplash) return;
        const timer = setTimeout(() => {
            setShowSplash(false);
            window.history.replaceState({}, '', '/');
        }, 2600);
        return () => clearTimeout(timer);
    }, [showSplash]);

    const activeSlider = sliders.length > 0 ? sliders[slide % sliders.length] : null;

    const liveItems = [
        { icon: Users, label: 'Jumlah Warga', value: population_stats.jumlah_warga },
        { icon: Building, label: 'Jumlah RT', value: population_stats.jumlah_rt },
        { icon: HomeIcon, label: 'Kepala Keluarga', value: population_stats.jumlah_kk },
    ];

    const liveStrip = (
        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3">
                <span className="text-[13px] font-bold tracking-wide text-text-secondary">Data Statistik Kecamatan Tarakan Tengah</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-border">
                {liveItems.map((it) => (
                    <div key={it.label} className="flex items-center gap-3 bg-surface px-5 py-4">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                            <it.icon className="size-5" aria-hidden />
                        </span>
                        <div className="leading-tight">
                            <span className="block text-xl sm:text-2xl font-bold text-on-surface">
                                <AnimatedCounter target={it.value} />
                            </span>
                            <span className="block text-[13px] text-text-secondary">{it.label}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <PublicLayout hideNav={showSplash}>
            <Head title="Beranda" />

            <AnimatePresence mode="wait">
                {showSplash ? (
                    <motion.section
                        key="splash"
                        id="splash"
                        className="relative flex h-screen w-full items-center justify-center overflow-hidden"
                        exit={{ opacity: 0, y: -60 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                    >
                        <div className="absolute inset-0 z-0">
                            <InfiniteGrid />
                        </div>
                        <div className="relative z-10 flex flex-col items-center text-center px-6">
                            <motion.img
                                src="/storage/cms/logo-trk.png"
                                alt="Logo Kota Tarakan"
                                className="mb-6 h-24 w-24 object-contain"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                            />
                            <motion.h1
                                className="mb-4 text-4xl font-bold text-primary"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4, duration: 0.4, ease: 'easeOut' }}
                            >
                                Kecamatan Tarakan Tengah
                            </motion.h1>
                            <motion.p
                                className="max-w-md text-lg text-on-surface-variant"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6, duration: 0.4, ease: 'easeOut' }}
                            >
                                Melayani dengan Hati, untuk Tarakan yang Lebih Baik.
                            </motion.p>
                        </div>
                    </motion.section>
                ) : (
                    <motion.div
                        key="beranda"
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                    >
            <section id="hero" ref={heroRef} className="relative flex h-[480px] w-full items-center border-b border-border bg-surface-container overflow-hidden">
                {activeSlider ? (
                    <>
                        <motion.div className="absolute inset-0 z-0" style={{ y: bgY }}>
                            {sliders.map((s, i) => (
                                <img
                                    key={i}
                                    src={s.image}
                                    alt={s.title ?? 'Slider banner'}
                                    aria-hidden={i !== slide % sliders.length}
                                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-in-out ${i === slide % sliders.length ? 'opacity-90' : 'opacity-0'}`}
                                />
                            ))}
                            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
                            {heroBlobs.map((c, i) => (
                                <div key={i} aria-hidden className={`pointer-events-none ${c}`} />
                            ))}
                        </motion.div>
                        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6">
                            <div key={slide} className="max-w-2xl animate-in fade-in-0 duration-700">
                                {activeSlider.title && (
                                    <>
                                        <h1 className="mb-4 text-[40px] font-bold leading-tight text-primary lg:text-[48px]">{activeSlider.title}</h1>
                                        <div className="flex flex-wrap items-center gap-3">
                                            {activeSlider.link_url && (
                                                activeSlider.link_url.startsWith('http') ? (
                                                    <a
                                                        href={activeSlider.link_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 rounded-full border border-primary/30 bg-surface/80 px-6 py-3 text-[15px] font-medium text-primary backdrop-blur-sm transition-colors hover:bg-surface"
                                                    >
                                                        Selengkapnya <ArrowRight className="size-[18px]" aria-hidden />
                                                    </a>
                                                ) : (
                                                    <Link
                                                        href={activeSlider.link_url}
                                                        className="flex items-center gap-2 rounded-full border border-primary/30 bg-surface/80 px-6 py-3 text-[15px] font-medium text-primary backdrop-blur-sm transition-colors hover:bg-surface"
                                                    >
                                                        Selengkapnya <ArrowRight className="size-[18px]" aria-hidden />
                                                    </Link>
                                                )
                                            )}
                                            <Link
                                                href="/pengaduan/buat"
                                                className="group inline-flex items-center gap-2.5 rounded-full bg-primary px-7 py-3.5 text-[15px] font-semibold text-on-primary shadow-md shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/30 active:translate-y-0"
                                            >
                                                <Megaphone className="size-[18px]" aria-hidden />
                                                Lapor/Cek Pengaduan
                                                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                                            </Link>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                        {sliders.length > 1 && (
                            <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2" role="tablist" aria-label="Pilih slider">
                                {sliders.map((s, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        onClick={() => setSlide(i)}
                                        aria-label={`Slider ${i + 1}`}
                                        className={`h-2 rounded-full transition-all ${i === slide ? 'w-6 bg-primary' : 'w-2 bg-text-muted/60'}`}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <motion.div className="absolute inset-0 z-0" style={{ y: bgY }}>
                            <img
                                src="/storage/cms/kantor-kecamatan.jpg"
                                alt="Kantor Kecamatan Tarakan Tengah"
                                className="h-full w-full object-cover opacity-90"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
                            {heroBlobs.map((c, i) => (
                                <div key={i} aria-hidden className={`pointer-events-none ${c}`} />
                            ))}
                        </motion.div>
                        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6">
                            <div className="max-w-2xl">
                                <span className="mb-4 inline-block rounded bg-primary-container px-3 py-1 text-[13px] font-medium text-on-primary-container">
                                    Portal Informasi Resmi
                                </span>
                                <h1 className="mb-4 text-[40px] font-bold leading-tight text-primary lg:text-[48px]">
                                    Melayani Masyarakat
                                    <br />
                                    Tarakan Tengah dengan Transparan.
                                </h1>
                                <p className="mb-6 max-w-xl text-[16px] leading-relaxed text-on-surface-variant">
                                    Akses layanan publik, informasi kependudukan, dan berita terkini seputar Kecamatan Tarakan Tengah secara
                                    mudah dan cepat melalui portal resmi ini.
                                </p>
                                <div className="flex gap-3">
                                    <Link
                                        href="/layanan"
                                        className="flex items-center gap-2 rounded bg-primary px-6 py-3 text-[15px] font-medium text-on-primary shadow-sm transition-colors hover:bg-primary-container"
                                    >
                                        Jelajahi Layanan <ArrowRight className="size-[18px]" aria-hidden />
                                    </Link>
                                    <Link
                                        href="/pengaduan/buat"
                                        className="flex items-center gap-2 rounded border border-primary bg-surface px-6 py-3 text-[15px] font-medium text-primary transition-colors hover:bg-surface-container-low"
                                    >
                                        Buat Pengaduan
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </section>

            {/* Layanan Publik */}
            <section className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="mb-1 text-4xl font-bold text-primary"><TypingText text="Layanan Publik" /></h2>
                        <p className="text-[15px] text-text-secondary">Akses cepat ke berbagai layanan administrasi kecamatan.</p>
                    </div>
                    <Link href="/layanan" className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark">
                        Lihat Semua Layanan <ChevronRight className="size-4" aria-hidden />
                    </Link>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    {featured_services.map((service, i) => {
                        const Icon = serviceIcons[i % serviceIcons.length];
                        return (
                            <Link
                                key={service.slug}
                                href={`/layanan/${service.slug}`}
                                className="group cursor-pointer rounded-lg border border-border bg-surface p-6 transition-all hover:border-outline-variant hover:shadow-md"
                            >
                                <div className="mb-4 flex size-12 items-center justify-center rounded bg-primary-container/10 text-primary">
                                    <Icon className="size-6" aria-hidden />
                                </div>
                                <h3 className="mb-1 text-lg font-semibold text-on-surface transition-colors group-hover:text-primary">
                                    {service.name}
                                </h3>
                                <p className="mb-4 line-clamp-3 text-[15px] text-on-surface-variant">{service.description}</p>
                                <span className="flex items-center gap-1 text-sm font-medium text-primary">
                                    {serviceCta[i % serviceCta.length]} <ArrowRight className="size-4" aria-hidden />
                                </span>
                            </Link>
                        );
                    })}
                </div>
                {liveStrip}
            </section>

            {/* Tentang Kecamatan */}
            <section className="border-y border-border bg-surface-container-lowest py-16">
                <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-6 lg:grid-cols-2">
                    <div>
                        <h2 className="mb-4 text-4xl font-bold text-primary"><TypingText text="Tentang Kecamatan" /></h2>
                        <div className="space-y-4 text-[15px] leading-relaxed text-on-surface-variant">
                            {tentangParagraphs.map((paragraph, i) => (
                                <p key={i}>{paragraph}</p>
                            ))}
                        </div>
                        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-4">
                            <div>
                                <span className="block text-2xl font-bold text-primary">{profile.kelurahan_count}</span>
                                <span className="text-sm text-text-secondary">Kelurahan</span>
                            </div>
                            <div>
                                <span className="block text-2xl font-bold text-primary">{population_stats.jumlah_rt}</span>
                                <span className="text-sm text-text-secondary">RT</span>
                            </div>
                            <div>
                                <span className="block text-2xl font-bold text-primary">{population_stats.jumlah_kk}</span>
                                <span className="text-sm text-text-secondary">Kepala Keluarga</span>
                            </div>
                        </div>
                    </div>
                    <div className="relative h-[400px] overflow-hidden rounded-lg border border-border shadow-sm">
                        <img src={profile.tentang_img ?? '/storage/cms/skyline-tarakan.png'} alt="Suasana Kota Tarakan" className="h-full w-full object-cover" />
                    </div>
                </div>
            </section>

            {/* Kelurahan */}
            {villages.length > 0 && (
                <section className="border-b border-border bg-surface-container-lowest py-16">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <h2 className="mb-1 text-4xl font-bold text-primary"><TypingText text="Kelurahan" /></h2>
                        <p className="mb-8 text-[15px] text-text-secondary">
                            Kelurahan di wilayah Kecamatan Tarakan Tengah ({villages.length} kelurahan).
                        </p>
                        <ImageAccordion villages={villages} />
                    </div>
                </section>
            )}

            {/* Pengaduan Selesai */}
            {completed_complaints.length > 0 && (
                <section className="border-b border-border bg-surface py-16">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <h2 className="mb-1 text-4xl font-bold text-primary"><TypingText text="Pengaduan yang Telah Selesai" /></h2>
                        <p className="mb-8 text-[15px] text-text-secondary">
                            Pengaduan dari warga yang berhasil ditangani oleh Kecamatan Tarakan Tengah.
                        </p>
                        <MasonryGrid
                            items={completed_complaints}
                            className="columns-1 sm:columns-2 lg:columns-3"
                            gap="1rem"
                            renderItem={(item) => (
                                <div className="relative overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 group">
                                    <img
                                        src={item.image}
                                        alt={item.title}
                                        className="w-full h-64 object-cover"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4">
                                        <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                                        {item.location && (
                                            <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
                                                <MapPin className="size-3 shrink-0" /> {item.location}
                                            </p>
                                        )}
                                        {item.description && (
                                            <p className="text-xs text-white/70 line-clamp-2 mt-1">{item.description}</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        />
                    </div>
                </section>
            )}

            {/* Maklumat Pelayanan */}
            <section className="border-b border-border bg-surface py-16">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="relative overflow-hidden rounded-lg border-2 border-primary/20 bg-surface-container-low p-8 md:p-12">
                        <div className="absolute -right-12 -top-12 opacity-5" aria-hidden>
                            <ShieldCheck className="size-[240px]" />
                        </div>
                        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
                            <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-primary shadow-sm">
                                <Gavel className="size-8 text-on-primary" aria-hidden />
                            </div>
                            <h2 className="mb-4 text-4xl font-bold text-primary"><TypingText text="Maklumat Pelayanan" /></h2>
                            <div className="space-y-4">
                                <p className="text-lg italic leading-relaxed text-on-surface">{profile.maklumat}</p>
                                <div className="mt-8 w-full border-t border-border pt-6">
                                    <p className="mb-4 text-[15px] text-on-surface-variant">
                                        Kami berkomitmen untuk memberikan pelayanan yang transparan, akuntabel, dan bebas dari pungutan liar
                                        demi mewujudkan tata kelola pemerintahan yang bersih di Kecamatan Tarakan Tengah.
                                    </p>
                                    <div className="flex flex-col items-center">
                                        <div className="mb-1 h-px w-32 bg-border" />
                                        <span className="text-sm font-bold uppercase tracking-wider text-primary">{profile.nama_camat}</span>
                                        <div className="mt-4 flex items-center gap-2 text-success">
                                            <BadgeCheck className="size-5" aria-hidden />
                                            <span className="text-[13px] font-medium">Dokumen Resmi Digital</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Visi, Misi & Struktur Organisasi */}
            <section className="mx-auto max-w-[1200px] px-6 py-16">
                <div className="grid gap-8 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-1">
                        <div className="rounded-lg border border-border bg-surface p-6">
                            <div className="mb-4 flex items-center gap-3">
                                <Eye className="size-5 text-primary" aria-hidden />
                                <h3 className="text-lg font-bold text-on-surface">Visi</h3>
                            </div>
                            <p className="text-[15px] italic text-on-surface-variant">{profile.visi}</p>
                        </div>
                        <div className="rounded-lg border border-border bg-surface p-6">
                            <div className="mb-4 flex items-center gap-3">
                                <Flag className="size-5 text-primary" aria-hidden />
                                <h3 className="text-lg font-bold text-on-surface">Misi</h3>
                            </div>
                            <ul className="space-y-3 text-[15px] text-on-surface-variant">
                                {misiItems.map((item, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                        <CheckCircle2 className="mt-1 size-[18px] shrink-0 text-success" aria-hidden />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                    <div className="lg:col-span-2">
                        <h2 className="mb-4 text-2xl font-bold text-primary"><TypingText text="Struktur Organisasi" /></h2>
                        <div className="flex h-[400px] items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-container-low p-4">
                            {profile.struktur_organisasi_img ? (
                                <img
                                    src={profile.struktur_organisasi_img}
                                    alt="Bagan Struktur Organisasi Kecamatan Tarakan Tengah"
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : (
                                <p className="text-sm text-text-muted">Bagan belum diunggah melalui panel admin.</p>
                            )}
                        </div>
                        <p className="mt-2 text-center text-[13px] text-text-muted">
                            Bagan Struktur Organisasi Pemerintah Kecamatan Tarakan Tengah
                        </p>
                    </div>
                </div>
            </section>

            {/* Pejabat */}
            {officials.length > 0 && (
                <section className="border-t border-border bg-surface py-16">
                    <div className="mx-auto max-w-[1200px] px-6">
                        <h2 className="mb-1 text-4xl font-bold text-primary"><TypingText text="Pejabat Kecamatan" /></h2>
                        <p className="mb-8 text-[15px] text-text-secondary">Struktur kepemimpinan Pemerintah Kecamatan Tarakan Tengah.</p>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {officials.map((o) => (
                                <div key={o.name} className="flex items-center gap-4 rounded-lg border border-border bg-surface p-5">
                                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-container">
                                        {o.photo ? (
                                            <img src={o.photo} alt={o.name} className="h-full w-full object-cover" />
                                        ) : (
                                            <UserRound className="size-8 text-primary" aria-hidden />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-on-surface">{o.name}</h3>
                                        <p className="text-sm text-text-secondary">{o.position}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Lokasi & Kontak */}
            <section className="border-t border-border bg-surface py-16">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="grid gap-8 md:grid-cols-2">
                        <div>
                            <h2 className="mb-4 text-4xl font-bold text-primary"><TypingText text="Lokasi & Kontak" /></h2>
                            <p className="mb-6 text-[15px] text-on-surface-variant">
                                Kunjungi kantor balai kecamatan pada jam kerja untuk layanan tatap muka, atau hubungi kami melalui saluran resmi
                                di bawah ini.
                            </p>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded border border-border bg-surface-container text-primary">
                                        <MapPin className="size-5" aria-hidden />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-on-surface">Alamat Kantor</h4>
                                        <p className="whitespace-pre-line text-[15px] text-on-surface-variant">{contact.alamat}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded border border-border bg-surface-container text-primary">
                                        <Clock className="size-5" aria-hidden />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-on-surface">Jam Operasional</h4>
                                        <p className="whitespace-pre-line text-[15px] text-on-surface-variant">{contact.jam_layanan}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <div className="flex size-10 shrink-0 items-center justify-center rounded border border-border bg-surface-container text-primary">
                                        <Phone className="size-5" aria-hidden />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-on-surface">Telepon & Email</h4>
                                        <p className="text-[15px] text-on-surface-variant">
                                            {contact.telepon}
                                            <br />
                                            {contact.email}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="relative h-[400px] overflow-hidden rounded-lg border border-border bg-surface-container-high">
                            <iframe
                                src={contact.maps_embed_url}
                                title="Peta Lokasi Kecamatan Tarakan Tengah"
                                className="h-full w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Counter */}
            <section className="border-t border-border bg-surface py-16">
                <div className="mx-auto max-w-[1200px] px-6">
                    <div className="mb-8 text-center">
                        <h2 className="text-4xl font-bold text-primary"><TypingText text="Statistik Pengunjung" /></h2>
                        <p className="mt-2 text-[15px] text-text-secondary">Jumlah pengunjung website Kecamatan Tarakan Tengah</p>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                        <div className="rounded-[12px] border border-border bg-white p-6 text-center shadow-sm">
                            <div className="mb-3 flex items-center justify-center gap-2">
                                <span className="size-2 rounded-full bg-danger animate-pulse" />
                                <span className="text-3xl font-bold text-primary">
                                    <AnimatedCounter target={String(visitor_stats.online)} />
                                </span>
                            </div>
                            <span className="text-[15px] font-medium text-text-secondary">Online</span>
                        </div>
                        <div className="rounded-[12px] border border-border bg-white p-6 text-center shadow-sm">
                            <div className="mb-3">
                                <span className="text-3xl font-bold text-primary">
                                    <AnimatedCounter target={String(visitor_stats.today)} />
                                </span>
                            </div>
                            <span className="text-[15px] font-medium text-text-secondary">Hari Ini</span>
                        </div>
                        <div className="rounded-[12px] border border-border bg-white p-6 text-center shadow-sm">
                            <div className="mb-3">
                                <span className="text-3xl font-bold text-primary">
                                    <AnimatedCounter target={String(visitor_stats.total)} />
                                </span>
                            </div>
                            <span className="text-[15px] font-medium text-text-secondary">Total Kunjungan</span>
                        </div>
                    </div>
                </div>
            </section>
            </motion.div>
                )}
            </AnimatePresence>
        </PublicLayout>
    );
}