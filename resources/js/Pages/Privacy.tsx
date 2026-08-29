import { Head } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

export default function Privacy() {
    const sections = [
        {
            title: 'Data yang Dikumpulkan',
            body: 'Saat menyampaikan pengaduan, kami mengumpulkan data yang Anda berikan secara sukarela: nama, nomor telepon atau email (opsional, dapat memilih anonim), kategori dan detail pengaduan, serta lampiran bukti. Sistem juga mencatat alamat IP dan waktu pengiriman untuk keamanan dan pencegahan penyalahgunaan.',
        },
        {
            title: 'Penggunaan Data',
            body: 'Data digunakan semata-mata untuk memproses, menindaklanjuti, dan mengevaluasi pengaduan serta meningkatkan kualitas pelayanan publik. Data tidak digunakan untuk tujuan lain di luar kepentingan pelayanan.',
        },
        {
            title: 'Perlindungan Privasi',
            body: 'Nama dan kontak pelapor disamarkan (masking) pada seluruh tampilan publik, termasuk daftar dan statistik pengaduan. Identitas lengkap hanya dapat dilihat oleh petugas/administrator yang berwenang. Pengaduan anonim tidak menampilkan identitas apa pun.',
        },
        {
            title: 'Penyimpanan & Keamanan',
            body: 'Data disimpan pada server milik Pemerintah Kota Tarakan dengan pembatasan akses. Akses administratif dicatat dalam audit log untuk menjamin akuntabilitas.',
        },
        {
            title: 'Hak Anda',
            body: 'Anda dapat menghubungi kantor kecamatan untuk meminta informasi, perbaikan, atau penghapusan data terkait pengaduan yang Anda sampaikan, sesuai ketentuan peraturan perundang-undangan yang berlaku.',
        },
    ];

    return (
        <PublicLayout>
            <Head title="Kebijakan Privasi" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Kebijakan Privasi</h1>
                    <p className="mt-2 text-text-secondary">Bagaimana Kecamatan Tarakan Tengah mengelola dan melindungi data Anda.</p>
                </div>
            </div>

            <div className="mx-auto max-w-[800px] space-y-6 px-6 py-12">
                {sections.map((section) => (
                    <section key={section.title} className="rounded-[12px] border border-border bg-white p-6">
                        <h2 className="flex items-center gap-2 text-lg font-semibold">
                            <ShieldCheck className="size-5 text-primary" aria-hidden /> {section.title}
                        </h2>
                        <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">{section.body}</p>
                    </section>
                ))}
            </div>
        </PublicLayout>
    );
}