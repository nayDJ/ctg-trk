import { Head, Link } from '@inertiajs/react';
import { Newspaper, CalendarDays, Images, FileText, ArrowRight } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Information() {
    const items = [
        { icon: Newspaper, title: 'Berita', desc: 'Informasi dan pengumuman terbaru seputar kecamatan.', href: '/informasi/berita' },
        { icon: CalendarDays, title: 'Agenda', desc: 'Jadwal kegiatan dan acara resmi kecamatan.', href: '/informasi/agenda' },
        { icon: Images, title: 'Galeri', desc: 'Dokumentasi foto kegiatan kecamatan.', href: '/informasi/galeri' },
        { icon: FileText, title: 'Dokumen PPID', desc: 'Dokumen informasi publik yang dapat diunduh.', href: '/ppid/dokumen' },
    ];

    return (
        <PublicLayout>
            <Head title="Informasi" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Informasi</h1>
                    <p className="mt-2 text-text-secondary">Berita, agenda, dan dokumen informasi publik Kecamatan Tarakan Tengah.</p>
                </div>
            </div>

            <div className="mx-auto grid max-w-[1200px] gap-4 px-6 py-12 md:grid-cols-3">
                {items.map(({ icon: Icon, title, desc, href }) => (
                    <Link key={href} href={href} className="group rounded-[12px] border border-border bg-white p-6 transition-shadow hover:shadow-md">
                        <Icon className="size-5 text-primary" aria-hidden />
                        <h2 className="mt-4 text-lg font-semibold group-hover:text-primary">{title}</h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{desc}</p>
                        <span className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                            Buka <ArrowRight className="size-4" aria-hidden />
                        </span>
                    </Link>
                ))}
            </div>
        </PublicLayout>
    );
}