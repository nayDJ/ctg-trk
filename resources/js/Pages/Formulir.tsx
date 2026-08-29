import { Head } from '@inertiajs/react';
import { FileText } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

// Kerangka halaman Download Formulir — daftar formulir diisi kemudian.
export default function Formulir() {
    return (
        <PublicLayout>
            <Head title="Download Formulir" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Download Formulir</h1>
                    <p className="mt-2 text-text-secondary">
                        Unduh formulir layanan administrasi Kecamatan Tarakan Tengah.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                    <FileText className="mx-auto mb-3 size-6 text-text-muted" aria-hidden />
                    Daftar formulir akan diisi kemudian.
                </p>
            </div>
        </PublicLayout>
    );
}