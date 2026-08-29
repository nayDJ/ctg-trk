import { Head } from '@inertiajs/react';
import { Info, Landmark, ShieldCheck, Users, Phone } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

// Kerangka halaman Profil PPID — teks diisi kemudian.
const sections = [
    {
        icon: Info,
        title: 'Apa itu PPID',
        body: 'Pejabat Pengelola Informasi dan Dokumentasi (PPID) adalah pejabat yang bertanggung jawab di bidang penyimpanan, pendokumentasian, penyediaan, dan/atau pelayanan informasi di lingkungan Pemerintah Kecamatan Tarakan Tengah.',
    },
    {
        icon: Landmark,
        title: 'Dasar Hukum',
        body: 'Undang-Undang Nomor 14 Tahun 2008 tentang Keterbukaan Informasi Publik beserta peraturan pelaksanaannya.',
    },
    {
        icon: Users,
        title: 'Pejabat PPID',
        body: 'Daftar Pejabat Pengelola Informasi dan Dokumentasi akan diisi kemudian.',
    },
    {
        icon: ShieldCheck,
        title: 'Hak Pemohon',
        body: 'Setiap orang berhak meminta, memperoleh, dan/atau menggunakan informasi publik sesuai dengan ketentuan peraturan perundang-undangan.',
    },
    {
        icon: Phone,
        title: 'Kontak PPID',
        body: 'Pengajuan permohonan informasi dapat dilakukan melalui menu Permohonan Info di menu PPID.',
    },
];

export default function PpidProfile() {
    return (
        <PublicLayout>
            <Head title="Profil PPID" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Profil PPID</h1>
                    <p className="mt-2 text-text-secondary">
                        Pejabat Pengelola Informasi dan Dokumentasi Kecamatan Tarakan Tengah.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-[860px] space-y-5 px-6 py-12">
                {sections.map(({ icon: Icon, title, body }) => (
                    <section key={title} className="rounded-[12px] border border-border bg-white p-6">
                        <div className="flex items-center gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                                <Icon className="size-5" aria-hidden />
                            </span>
                            <h2 className="text-lg font-semibold">{title}</h2>
                        </div>
                        <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-text-secondary">{body}</p>
                    </section>
                ))}
            </div>
        </PublicLayout>
    );
}