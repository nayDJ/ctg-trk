import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, Copy, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';

// DS 20: icon sederhana, heading sukses, ticket + tracking code, warning simpan, CTA.
export default function Success({ ticket, trackingCode }: { ticket: string; trackingCode: string }) {
    const [copied, setCopied] = useState<string | null>(null);

    const copy = async (text: string, label: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(null), 2000);
    };

    const CopyButton = ({ label, value }: { label: string; value: string }) => (
        <button
            type="button"
            onClick={() => copy(value, label)}
            className="inline-flex items-center gap-1.5 text-[13px] text-primary hover:underline"
        >
            <Copy className="size-3.5" aria-hidden />
            {copied === label ? 'Tersalin' : 'Salin'}
        </button>
    );

    return (
        <PublicLayout>
            <Head title="Pengaduan Berhasil Dikirim" />

            <div className="mx-auto max-w-[720px] px-6 py-20 text-center">
                <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
                <h1 className="mt-5 text-[28px] font-bold lg:text-[36px]">Pengaduan Berhasil Dikirim</h1>
                <p className="mt-3 text-text-secondary">Pengaduan Anda telah diterima oleh sistem.</p>

                <div className="mx-auto mt-10 max-w-md rounded-[12px] border border-border bg-white p-8">
                    <dl className="space-y-6 text-left">
                        <div className="flex items-center justify-between gap-3">
                            <dt className="text-sm text-text-secondary">Nomor Tiket</dt>
                            <dd className="flex items-center gap-2">
                                <span className="font-mono text-sm font-semibold">{ticket}</span>
                                <CopyButton label="ticket" value={ticket} />
                            </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3 border-t border-border pt-6">
                            <dt className="text-sm text-text-secondary">Kode Tracking</dt>
                            <dd className="flex items-center gap-2">
                                <span className="font-mono text-sm font-semibold tracking-widest">{trackingCode}</span>
                                <CopyButton label="tracking" value={trackingCode} />
                            </dd>
                        </div>
                    </dl>
                </div>

                <p className="mx-auto mt-8 max-w-md rounded-[10px] bg-warning-bg p-4 text-[13px] leading-relaxed text-warning">
                    Simpan nomor tiket dan kode tracking. Kode tersebut diperlukan untuk melihat perkembangan pengaduan.
                </p>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link href="/pengaduan/cek" className="inline-flex h-11 items-center rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:brightness-95">
                        Cek Status <ArrowRight className="ml-1.5 size-4" aria-hidden />
                    </Link>
                    <Link href="/" className="inline-flex h-11 items-center rounded-lg border border-[#D8DEDD] bg-white px-6 text-sm font-semibold text-foreground hover:bg-muted">
                        Kembali ke Beranda
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
