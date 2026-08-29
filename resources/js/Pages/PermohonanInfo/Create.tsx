import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Info, Search } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function Create() {
    const [data, setData] = useState({ name: '', email: '', phone: '', request_type: '', details: '' });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const set = (key: string, value: string) => setData((d) => ({ ...d, [key]: value }));

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post('/permohonan-info', data, {
            onError: (err) => setErrors(err),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <PublicLayout>
            <Head title="Permohonan Informasi" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Permohonan Informasi</h1>
                    <p className="mt-2 text-text-secondary">
                        Ajukan permohonan informasi publik sesuai Undang-Undang Keterbukaan Informasi Publik (UU No. 14 Tahun 2008).
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-[720px] px-6 pt-8">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border bg-white p-5">
                    <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                            <Search className="size-5" aria-hidden />
                        </span>
                        <div>
                            <p className="font-medium">Sudah mengirim permohonan?</p>
                            <p className="text-[13px] text-text-secondary">Lacak status dengan nomor tiket &amp; kode tracking.</p>
                        </div>
                    </div>
                    <Link
                        href="/permohonan-info/cek"
                        className="rounded bg-primary px-5 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container"
                    >
                        Lacak Status
                    </Link>
                </div>
            </div>

            <form onSubmit={submit} className="mx-auto max-w-[720px] px-6 pb-12 pt-8" noValidate>
                <section className="rounded-[12px] border border-border bg-white p-6 lg:p-8">
                    <h2 className="text-lg font-semibold">Data Pemohon</h2>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                                Nama Lengkap <span aria-hidden className="text-danger">*</span>
                            </Label>
                            <Input id="name" value={data.name} onChange={(e) => set('name', e.target.value)} />
                            {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                        </div>
                        <div>
                            <Label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                                Email <span aria-hidden className="text-danger">*</span>
                            </Label>
                            <Input id="email" type="email" value={data.email} onChange={(e) => set('email', e.target.value)} />
                            {errors.email && <p className="mt-1 text-[13px] text-danger">{errors.email}</p>}
                        </div>
                        <div>
                            <Label htmlFor="phone" className="mb-1.5 block text-sm font-medium">Nomor HP (opsional)</Label>
                            <Input id="phone" value={data.phone} onChange={(e) => set('phone', e.target.value)} placeholder="08xxxxxxxxxx" />
                            {errors.phone && <p className="mt-1 text-[13px] text-danger">{errors.phone}</p>}
                        </div>
                        <div>
                            <Label htmlFor="request_type" className="mb-1.5 block text-sm font-medium">Jenis Informasi (opsional)</Label>
                            <Input id="request_type" value={data.request_type} onChange={(e) => set('request_type', e.target.value)} placeholder="Contoh: Data penduduk, PAD, kebijakan" />
                            {errors.request_type && <p className="mt-1 text-[13px] text-danger">{errors.request_type}</p>}
                        </div>
                        <div className="sm:col-span-2">
                            <Label htmlFor="details" className="mb-1.5 block text-sm font-medium">
                                Rincian Informasi yang Diminta <span aria-hidden className="text-danger">*</span>
                            </Label>
                            <Textarea
                                id="details"
                                rows={6}
                                value={data.details}
                                onChange={(e) => set('details', e.target.value)}
                                placeholder="Jelaskan informasi apa yang Anda butuhkan secara spesifik, contoh: data jumlah penduduk per kelurahan tahun terakhir."
                            />
                            {errors.details && <p className="mt-1 text-[13px] text-danger">{errors.details}</p>}
                        </div>
                    </div>
                </section>

                <p className="mt-6 flex gap-3 rounded-[10px] bg-info-bg p-4 text-[13px] leading-relaxed text-info">
                    <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>
                        Setelah dikirim, Anda akan mendapat nomor tiket dan kode tracking untuk memantau status permohonan melalui{' '}
                        <Link href="/permohonan-info/cek" className="font-medium text-info underline underline-offset-2">halaman cek status</Link>.
                    </span>
                </p>

                <Button type="submit" disabled={processing} className="mt-6 h-11 w-full text-sm font-semibold lg:w-auto lg:px-8">
                    {processing ? 'Mengirim…' : 'Kirim Permohonan'}
                </Button>
            </form>
        </PublicLayout>
    );
}