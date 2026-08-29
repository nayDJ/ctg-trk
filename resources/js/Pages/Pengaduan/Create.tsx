import { Head, Link } from '@inertiajs/react';
import { ExternalLink, FileText, MapPin, Phone, Mail, Search } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Button } from '@/components/ui/button';

const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfw3WqQEYekKk_PtKdf1mZlxdJTy4H0tPTHFvXDsIhY_D0hsQ/viewform?usp=publish-editor';

export default function Create() {
    return (
        <PublicLayout>
            <Head title="Buat Pengaduan" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Buat Pengaduan</h1>
                    <p className="mt-2 text-text-secondary">Sampaikan keluhan atau laporan Anda melalui form pengaduan online kami.</p>
                </div>
            </div>

            <div className="mx-auto max-w-[720px] px-6 pt-8">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border bg-white p-5">
                    <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                            <Search className="size-5" aria-hidden />
                        </span>
                        <div>
                            <p className="font-medium">Sudah mengirim pengaduan?</p>
                            <p className="text-[13px] text-text-secondary">Lacak status dengan nomor tiket &amp; kode tracking.</p>
                        </div>
                    </div>
                    <Link
                        href="/pengaduan/cek"
                        className="rounded bg-primary px-5 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container"
                    >
                        Lacak Status
                    </Link>
                </div>
            </div>

            <div className="mx-auto max-w-[720px] px-6 pb-12 pt-8">
                {/* Cara Mengadu */}
                <div className="mb-6 rounded-[12px] border border-border bg-white p-6">
                    <h2 className="mb-4 text-lg font-bold text-on-surface">Cara Mengadu</h2>
                    <ol className="space-y-3 text-[15px] text-on-surface-variant">
                        <li className="flex items-start gap-3">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-on-primary">1</span>
                            <span>Klik tombol &quot;Isi Pengaduan&quot; di bawah</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-on-primary">2</span>
                            <span>Isi form dengan data yang benar</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-on-primary">3</span>
                            <span>Simpan nomor tiket yang dikirim ke email Anda</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-on-primary">4</span>
                            <span>Lacak status pengaduan di halaman ini</span>
                        </li>
                    </ol>
                </div>

                {/* Yang Perlu Disiapkan */}
                <div className="mb-6 rounded-[12px] border border-border bg-white p-6">
                    <h2 className="mb-4 text-lg font-bold text-on-surface">Yang Perlu Disiapkan</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            { icon: FileText, text: 'Judul & deskripsi pengaduan' },
                            { icon: Phone, text: 'Nomor telepon aktif' },
                            { icon: Mail, text: 'Email (opsional, untuk notifikasi)' },
                            { icon: MapPin, text: 'Lokasi kejadian (opsional)' },
                        ].map((item) => (
                            <div key={item.text} className="flex items-center gap-2 text-[15px] text-on-surface-variant">
                                <item.icon className="size-4 shrink-0 text-primary" aria-hidden />
                                {item.text}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tombol Redirect */}
                <div className="text-center">
                    <a href={GOOGLE_FORM_URL} target="_blank" rel="noopener noreferrer">
                        <Button className="h-12 px-8 text-lg">
                            Isi Pengaduan <ExternalLink className="ml-2 size-5" />
                        </Button>
                    </a>
                    <p className="mt-3 text-[13px] text-text-muted">
                        Anda akan diarahkan ke Google Form
                    </p>
                </div>
            </div>
        </PublicLayout>
    );
}
