import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageSquareWarning, ExternalLink, FileText, Search } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';

const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfw3WqQEYekKk_PtKdf1mZlxdJTy4H0tPTHFvXDsIhY_D0hsQ/viewform?usp=publish-editor';

export default function Contact({ contact, flash }: { contact: Record<string, string>; flash?: { success?: string } }) {
    const [tab, setTab] = useState<'pesan' | 'pengaduan'>('pesan');
    const { data, setData, post, processing, errors, reset } = useForm({ name: '', email: '', subject: '', message: '' });

    const items = [
        { icon: MapPin, label: 'Alamat', value: contact.alamat ?? '' },
        { icon: Phone, label: 'Telepon', value: contact.telepon ?? '' },
        { icon: Mail, label: 'Email', value: contact.email ?? '' },
        { icon: Clock, label: 'Jam Pelayanan', value: contact.jam_layanan ?? '' },
    ];

    const submit = () => post('/kontak', { onSuccess: () => reset() });

    return (
        <PublicLayout>
            <Head title="Kontak" />

            <div className="bg-surface-container-lowest py-16">
                <div className="mx-auto max-w-[1200px] px-6">
                    <h2 className="mb-1 text-3xl font-bold text-primary">Layanan Bantuan</h2>
                    <p className="mb-8 text-[15px] text-text-secondary">Pilih salah satu untuk menyampaikan pengaduan atau kritik dan saran.</p>

                    {flash?.success && (
                        <p className="mb-6 rounded-[10px] bg-success-bg px-4 py-3 text-sm text-success">{flash.success}</p>
                    )}

                    <div className="mb-8 inline-flex rounded-lg border border-border bg-surface p-1" role="tablist" aria-label="Pilih jenis pesan">
                        <button
                            type="button"
                            role="tab"
                            aria-selected={tab === 'pesan'}
                            onClick={() => setTab('pesan')}
                            className={`rounded-md px-5 py-2 text-sm font-medium transition-colors ${
                                tab === 'pesan' ? 'bg-primary text-on-primary' : 'text-text-secondary hover:text-primary'
                            }`}
                        >
                            Kritik & Saran
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={tab === 'pengaduan'}
                            onClick={() => setTab('pengaduan')}
                            className={`rounded-md px-5 py-2 text-sm font-medium transition-colors ${
                                tab === 'pengaduan' ? 'bg-primary text-on-primary' : 'text-text-secondary hover:text-primary'
                            }`}
                        >
                            <MessageSquareWarning className="mr-1.5 inline size-4" aria-hidden />
                            Pengaduan
                        </button>
                    </div>

                    {tab === 'pesan' ? (
                        <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid gap-4 rounded-[12px] border border-border bg-white p-6 md:grid-cols-2">
                            <div>
                                <Label htmlFor="msg-name" className="mb-1.5 block text-sm font-medium">Nama</Label>
                                <Input id="msg-name" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                                {errors.name && <p className="mt-1 text-[13px] text-danger">{errors.name}</p>}
                            </div>
                            <div>
                                <Label htmlFor="msg-email" className="mb-1.5 block text-sm font-medium">Email</Label>
                                <Input id="msg-email" type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                                {errors.email && <p className="mt-1 text-[13px] text-danger">{errors.email}</p>}
                            </div>
                            <div className="md:col-span-2">
                                <Label htmlFor="msg-subject" className="mb-1.5 block text-sm font-medium">Subjek</Label>
                                <Input id="msg-subject" value={data.subject} onChange={(e) => setData('subject', e.target.value)} />
                                {errors.subject && <p className="mt-1 text-[13px] text-danger">{errors.subject}</p>}
                            </div>
                            <div className="md:col-span-2">
                                <Label htmlFor="msg-message" className="mb-1.5 block text-sm font-medium">Pesan</Label>
                                <Textarea id="msg-message" rows={5} value={data.message} onChange={(e) => setData('message', e.target.value)} />
                                {errors.message && <p className="mt-1 text-[13px] text-danger">{errors.message}</p>}
                            </div>
                            <div className="md:col-span-2">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex items-center gap-2 rounded bg-primary px-5 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container disabled:opacity-60"
                                >
                                    <Send className="size-4" aria-hidden /> {processing ? 'Mengirim…' : 'Kirim Pesan'}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div>
                            {/* Sudah mengirim pengaduan? */}
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border bg-white p-5">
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

                            {/* Yang Perlu Disiapkan — Vertical Stepper */}
                            <div className="mb-6 rounded-[12px] border border-border bg-white p-6">
                                <h2 className="mb-4 text-lg font-bold text-on-surface">Yang Perlu Disiapkan</h2>
                                <div className="space-y-0">
                                    {[
                                        { icon: FileText, text: 'Judul & deskripsi pengaduan', required: true },
                                        { icon: Phone, text: 'Nomor telepon aktif', required: true },
                                        { icon: Mail, text: 'Email (opsional)', required: false },
                                        { icon: MapPin, text: 'Lokasi kejadian (opsional)', required: false },
                                    ].map((item, i, arr) => (
                                        <div key={item.text} className="relative flex gap-4">
                                            {/* Vertical line */}
                                            {i < arr.length - 1 && (
                                                <div className="absolute left-[11px] top-6 h-full w-0.5 bg-gray-200" />
                                            )}
                                            {/* Dot */}
                                            <div className={`relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-[13px] ${
                                                item.required
                                                    ? 'bg-primary text-white'
                                                    : 'bg-gray-300 text-white'
                                            }`}>
                                                {i + 1}
                                            </div>
                                            {/* Content */}
                                            <div className="flex items-center gap-2 pb-6 text-[15px] text-on-surface-variant">
                                                <item.icon className="size-4 shrink-0 text-primary" aria-hidden />
                                                <span>{item.text}</span>
                                            </div>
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
                    )}
                </div>
            </div>

            <div className="border-t border-border">
                <div className="mx-auto max-w-[1200px] px-6 py-12">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Kontak Kami</h1>
                    <p className="mt-2 mb-8 text-text-secondary">Sampaikan pengaduan atau kritik dan saran kepada kami.</p>
                    <div className="grid gap-10 lg:grid-cols-2">
                        <div className="space-y-5">
                            {items.map(({ icon: Icon, label, value }) => (
                                <div key={label} className="flex gap-4 rounded-[12px] border border-border bg-white p-5">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                                        <Icon className="size-5" aria-hidden />
                                    </span>
                                    <div>
                                        <p className="text-sm font-medium">{label}</p>
                                        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="overflow-hidden rounded-[12px] border border-border bg-white">
                            {contact.maps_embed_url ? (
                                <iframe
                                    src={contact.maps_embed_url}
                                    title="Peta Lokasi Kecamatan Tarakan Tengah"
                                    className="h-full min-h-[320px] w-full border-0"
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                            ) : (
                                <div className="flex min-h-[320px] flex-col items-center justify-center p-10 text-center">
                                    <MapPin className="size-6 text-text-muted" aria-hidden />
                                    <p className="mt-3 text-sm text-text-secondary">Peta lokasi kantor kecamatan akan ditampilkan di sini.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
