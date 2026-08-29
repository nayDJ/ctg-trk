import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    CheckCircle2,
    ChevronDown,
    ClipboardCheck,
    Clock,
    Eye,
    FileText,
    Globe,
    Inbox,
    Mail,
    MapPin,
    Megaphone,
    MessagesSquare,
    Phone,
    Search,
    Send,
    Timer,
    Wrench,
} from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

const LAPOR_URL = 'https://www.lapor.go.id';

const reasons = [
    { icon: Eye, title: 'Transparan', desc: 'Proses penanganan dapat dipantau dan dipertanggungjawabkan.' },
    { icon: Timer, title: 'Cepat', desc: 'Ditindaklanjuti sesuai SOP tanpa penundaan.' },
    { icon: ClipboardCheck, title: 'Akuntabel', desc: 'Penyelesaian sesuai peraturan perundang-undangan.' },
    { icon: MessagesSquare, title: 'Responsif', desc: 'Tanggapan cepat, proaktif, dan tepat sasaran.' },
];

const flowSteps = [
    { icon: Inbox, title: 'Pengaduan', desc: 'Laporan diterima' },
    { icon: Search, title: 'Verifikasi', desc: 'Pengecekan data' },
    { icon: FileText, title: 'Telaah', desc: 'Analisis masalah' },
    { icon: Wrench, title: 'Tindak Lanjut', desc: 'Penyelesaian' },
    { icon: CheckCircle2, title: 'Selesai', desc: 'Laporan ditutup' },
];

const onlineSteps = [
    { title: 'Buka Situs/Aplikasi', desc: 'Buka lapor.go.id atau aplikasi SP4N-LAPOR' },
    { title: 'Login / Buat Akun', desc: 'Masuk atau daftar akun terlebih dahulu' },
    { title: 'Tulis Laporan', desc: 'Pilih kategori & uraikan keluhan Anda' },
    { title: 'Unggah Bukti', desc: 'Lampirkan foto/dokumen pendukung' },
    { title: 'Kirim & Dapatkan Tiket', desc: 'Laporan terkirim, catat nomor tiket' },
    { title: 'Pantau Status', desc: 'Lacak perkembangan tindak lanjut' },
];

const directSteps = [
    { title: 'Datang ke Kantor', desc: 'Hadir pada jam pelayanan kantor' },
    { title: 'Temui Petugas', desc: 'Sampaikan maksud ke petugas layanan' },
    { title: 'Sampaikan Laporan', desc: 'Uraikan keluhan secara lengkap' },
    { title: 'Verifikasi Data', desc: 'Petugas memeriksa data & bukti' },
    { title: 'Terima Bukti Lapor', desc: 'Dapatkan tanda terima laporan' },
    { title: 'Tunggu Notifikasi', desc: 'Pantau tindak lanjut via petugas' },
];

const faqs = [
    {
        q: 'Berapa lama laporan saya diproses?',
        a: 'Verifikasi dilakukan maksimal 3 hari kerja, kemudian tindak lanjut sesuai SOP maksimal 7 hari kerja sejak laporan diverifikasi.',
    },
    {
        q: 'Apakah identitas pelapor dirahasiakan?',
        a: 'Ya. Anda dapat memilih status Anonim atau Rahasia saat menyampaikan laporan.',
    },
    {
        q: 'Dokumen apa yang perlu dilampirkan?',
        a: 'Foto atau dokumen pendukung yang memperkuat laporan Anda, seperti bukti transaksi, foto lokasi, atau surat keterangan.',
    },
];

function GuideSteps({ steps, accent }: { steps: typeof onlineSteps; accent: 'primary' | 'warning' }) {
    const isWarning = accent === 'warning';
    const dotClass = isWarning ? 'bg-warning' : 'bg-primary';
    const lineClass = isWarning ? 'bg-warning/40' : 'bg-primary/40';

    return (
        <div className="flex flex-col items-center">
            {steps.map((step, index) => {
                const isLast = index === steps.length - 1;
                return (
                    <div key={step.title} className="flex flex-col items-center">
                        <div className={`flex size-9 shrink-0 items-center justify-center rounded-full ${dotClass} text-[13px] font-semibold text-white shadow-md`}>
                            <Check className="size-4" aria-hidden />
                        </div>
                        <div className="mt-3 text-center">
                            <p className="text-[14px] font-semibold">{step.title}</p>
                            <p className="mt-0.5 text-[13px] text-text-secondary">{step.desc}</p>
                        </div>
                        {!isLast && <div className={`mt-3 h-6 w-0.5 ${lineClass}`} aria-hidden />}
                    </div>
                );
            })}
        </div>
    );
}

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
    return (
        <div className="mb-10 text-center">
            <span className="mb-4 inline-block rounded bg-primary-container px-3 py-1 text-[13px] font-medium text-on-primary-container">
                {eyebrow}
            </span>
            <h2 className="text-3xl font-bold text-primary">{title}</h2>
            {subtitle && <p className="mx-auto mt-2 max-w-2xl text-[15px] text-text-secondary">{subtitle}</p>}
        </div>
    );
}

export default function Sp4nLapor() {
    return (
        <PublicLayout>
            <Head title="SP4N-LAPOR" />

            <section className="relative overflow-hidden bg-primary-dark text-white">
                <div className="pointer-events-none absolute -right-20 -top-24 size-[360px] rounded-full bg-primary-light/20 blur-3xl" aria-hidden />
                <div className="pointer-events-none absolute -bottom-28 left-1/4 size-[320px] rounded-full bg-info/15 blur-3xl" aria-hidden />

                <div className="relative mx-auto flex max-w-[1200px] flex-col items-center gap-10 px-6 py-16 lg:flex-row lg:py-24">
                    <div className="flex-1 text-center lg:text-left">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[13px] font-medium text-white">
                            <Megaphone className="size-4" aria-hidden />
                            SP4N-LAPOR
                        </span>
                        <h1 className="mt-5 text-[32px] font-bold leading-tight lg:text-[44px]">
                            Sampaikan Pengaduan,
                            <br className="hidden lg:block" /> Pantau Tindak Lanjutnya
                        </h1>
                        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-white/80 lg:mx-0">
                            Sampaikan aspirasi, pengaduan, atau permintaan informasi melalui Sistem Pengelolaan Pengaduan Pelayanan
                            Publik Nasional — LAPOR! (SP4N-LAPOR). Kecamatan Tarakan Tengah berkomitmen menindaklanjuti setiap
                            laporan dengan cepat, transparan, dan akuntabel.
                        </p>
                        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                            <a
                                href={LAPOR_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-primary shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
                            >
                                Buat Pengaduan
                                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                            </a>
                            <a
                                href={LAPOR_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-white/10"
                            >
                                <Search className="size-4" aria-hidden />
                                Cek Status Laporan
                            </a>
                        </div>
                    </div>

                    <div className="w-full max-w-sm shrink-0">
                        <div className="rounded-[20px] bg-gradient-to-br from-primary to-primary-dark p-1 shadow-2xl">
                            <div className="rounded-[18px] bg-white/95 p-8 text-center">
                                <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary-light text-primary">
                                    <Send className="size-10" aria-hidden />
                                </div>
                                <p className="mt-4 text-[15px] font-semibold text-on-surface">SP4N-LAPOR!</p>
                                <p className="mt-1 text-[13px] text-text-secondary">Satu pintu pengaduan pelayanan publik nasional</p>
                                <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-success-bg px-3 py-1 text-[13px] font-medium text-success">
                                    <CheckCircle2 className="size-4" aria-hidden />
                                    Terintegrasi Nasional
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-16">
                    <SectionHeader eyebrow="Kenapa Lapor?" title="Mengapa Menyampaikan Pengaduan?" />
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {reasons.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="rounded-[12px] border border-border bg-white p-6 text-center shadow-sm">
                                <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary-light text-primary">
                                    <Icon className="size-8" aria-hidden />
                                </div>
                                <h3 className="mt-4 text-[17px] font-semibold">{title}</h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-surface-container-lowest">
                <div className="mx-auto max-w-[1200px] px-6 py-16">
                    <SectionHeader eyebrow="Dua Jalur" title="Pilih Jalur Pengaduan" />
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="rounded-[16px] border border-border bg-white p-8 shadow-sm">
                            <div className="flex size-14 items-center justify-center rounded-full bg-primary text-on-primary">
                                <Globe className="size-7" aria-hidden />
                            </div>
                            <h3 className="mt-4 text-xl font-bold">SP4N-LAPOR!</h3>
                            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                                Sistem nasional yang terintegrasi dengan seluruh kementerian/lembaga dan pemerintah daerah. Lapor kapan
                                saja, dari mana saja.
                            </p>
                            <a
                                href={LAPOR_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-[15px] font-semibold text-on-primary shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-dark"
                            >
                                Buat Laporan di SP4N-LAPOR
                                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                            </a>
                        </div>
                        <div className="rounded-[16px] border border-border bg-white p-8 shadow-sm">
                            <div className="flex size-14 items-center justify-center rounded-full bg-warning text-white">
                                <MapPin className="size-7" aria-hidden />
                            </div>
                            <h3 className="mt-4 text-xl font-bold">Datang ke Kantor</h3>
                            <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                                Sampaikan pengaduan langsung kepada petugas layanan Kecamatan Tarakan Tengah pada jam kerja. Bawa
                                dokumen pendukung yang relevan.
                            </p>
                            <a
                                href="#kontak"
                                className="group mt-6 inline-flex items-center gap-2 rounded-full border border-warning/40 px-6 py-3 text-[15px] font-medium text-warning transition-colors hover:bg-warning-bg"
                            >
                                Lihat Informasi Lokasi &amp; Jam Buka
                                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-16">
                    <SectionHeader eyebrow="Bagaimana Kami Menindaklanjuti" title="Alur Penanganan Pengaduan" />
                    <div className="relative">
                        <div className="absolute left-[10%] right-[10%] top-8 hidden h-0.5 bg-primary-light md:block" aria-hidden />
                        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-5">
                            {flowSteps.map(({ icon: Icon, title, desc }, index) => (
                                <div key={title} className="relative z-10 flex flex-col items-center text-center">
                                    <div className="flex size-16 items-center justify-center rounded-full bg-primary text-on-primary shadow-md">
                                        <Icon className="size-7" aria-hidden />
                                    </div>
                                    <p className="mt-4 text-[12px] font-semibold uppercase tracking-wide text-primary">Langkah {index + 1}</p>
                                    <p className="mt-1 text-[15px] font-semibold">{title}</p>
                                    <p className="mt-1 text-[13px] text-text-secondary">{desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-surface-container-lowest">
                <div className="mx-auto max-w-[1200px] px-6 py-16">
                    <SectionHeader
                        eyebrow="Langkah-Langkah"
                        title="Panduan Detail Pelaporan"
                        subtitle="Ikuti langkah sesuai jalur yang Anda pilih. Setiap laporan akan dipantau hingga tuntas."
                    />

                    <div className="space-y-8">
                        <div className="rounded-[16px] border border-border bg-white p-6 shadow-sm md:p-10">
                            <div className="mb-10 flex flex-col items-center text-center">
                                <div className="flex size-12 items-center justify-center rounded-full bg-primary text-on-primary">
                                    <Globe className="size-6" aria-hidden />
                                </div>
                                <h3 className="mt-3 text-xl font-bold text-primary">Pengaduan Online</h3>
                                <p className="mt-1 text-sm text-text-secondary">Melalui situs atau aplikasi SP4N-LAPOR</p>
                            </div>
                            <GuideSteps steps={onlineSteps} accent="primary" />
                        </div>

                        <div className="rounded-[16px] border border-border bg-white p-6 shadow-sm md:p-10">
                            <div className="mb-10 flex flex-col items-center text-center">
                                <div className="flex size-12 items-center justify-center rounded-full bg-warning text-white">
                                    <MapPin className="size-6" aria-hidden />
                                </div>
                                <h3 className="mt-3 text-xl font-bold text-warning">Pengaduan Langsung</h3>
                                <p className="mt-1 text-sm text-text-secondary">Datang ke kantor Kecamatan Tarakan Tengah</p>
                            </div>
                            <GuideSteps steps={directSteps} accent="warning" />
                        </div>
                    </div>
                </div>
            </section>

            <section id="kontak" className="bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-16">
                    <SectionHeader eyebrow="Kontak" title="Kontak &amp; Jam Pelayanan" />
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="rounded-[12px] border border-border bg-white p-6 shadow-sm">
                            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                                <MapPin className="size-5" aria-hidden />
                            </span>
                            <p className="mt-4 text-sm font-medium">Alamat Kantor</p>
                            <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                                Jl. Pulau Sumatera, Kelurahan Pamusian, Kecamatan Tarakan Tengah, Kota Tarakan, Kalimantan Utara.
                            </p>
                            <a
                                href="https://maps.google.com/?q=Kecamatan+Tarakan+Tengah"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-dark"
                            >
                                Lihat Lokasi di Peta <ArrowRight className="size-4" aria-hidden />
                            </a>
                        </div>
                        <div className="rounded-[12px] border border-border bg-white p-6 shadow-sm">
                            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                                <Mail className="size-5" aria-hidden />
                            </span>
                            <p className="mt-4 text-sm font-medium">Email</p>
                            <p className="mt-1 text-sm leading-relaxed text-text-secondary">kec_tarakantengah@tarakan.go.id</p>
                            <div className="mt-4 flex items-center gap-2 text-sm text-text-secondary">
                                <Phone className="size-4" aria-hidden />
                                Hubungi melalui lapor.go.id
                            </div>
                        </div>
                        <div className="rounded-[12px] border border-border bg-white p-6 shadow-sm">
                            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-light text-primary">
                                <Clock className="size-5" aria-hidden />
                            </span>
                            <p className="mt-4 text-sm font-medium">Jam Pelayanan</p>
                            <ul className="mt-2 space-y-2 text-sm">
                                <li className="flex items-center justify-between gap-3">
                                    <span className="text-text-secondary">Senin – Kamis</span>
                                    <span className="font-medium">07.30 – 15.30 WITA</span>
                                </li>
                                <li className="flex items-center justify-between gap-3">
                                    <span className="text-text-secondary">Jumat</span>
                                    <span className="font-medium">07.30 – 11.30 WITA</span>
                                </li>
                                <li className="flex items-center justify-between gap-3 border-t border-border pt-2">
                                    <span className="text-text-secondary">Sabtu, Minggu &amp; Libur</span>
                                    <span className="rounded-full bg-danger-bg px-3 py-0.5 text-[13px] font-medium text-danger">Tutup</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-surface-container-lowest">
                <div className="mx-auto max-w-[1200px] px-6 py-16">
                    <SectionHeader eyebrow="FAQ" title="Pertanyaan Umum" />
                    <div className="mx-auto max-w-3xl space-y-3">
                        {faqs.map(({ q, a }) => (
                            <details key={q} className="group rounded-[12px] border border-border bg-white">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                                    {q}
                                    <ChevronDown className="size-4 shrink-0 text-text-secondary transition-transform duration-200 group-open:rotate-180" aria-hidden />
                                </summary>
                                <p className="px-5 pb-5 text-sm leading-relaxed text-text-secondary">{a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}