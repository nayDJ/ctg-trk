import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, ClipboardCheck, FileUp, Hammer, MessageSquare, XCircle } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/components/StatusBadge';
import FileThumb from '@/components/FileThumb';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface HistoryItem {
    status: string;
    tone: string;
    note: string | null;
    admin: string | null;
    changed_at: string;
}

interface FileItem {
    url: string;
    name: string;
    is_image: boolean;
}

interface Props {
    complaint: {
        id: number;
        ticket: string;
        tracking_code: string;
        pelapor: string;
        phone: string;
        email: string;
        address: string;
        is_anonymous: boolean;
        category: string | null;
        title: string;
        description: string;
        location: string | null;
        status: string;
        tone: string;
        status_value: string;
        submitted_at: string;
        evidence: FileItem[];
        follow_ups: FileItem[];
        histories: HistoryItem[];
    };
}

// DS 30: header (tiket + status + aksi), sections pelapor/pengaduan/bukti/timeline/respons/bukti tindak lanjut.
export default function ComplaintShow({ complaint: c }: Props) {
    const { props } = usePage();
    const user = (props.auth as { user?: { role?: string } } | undefined)?.user;
    const canNotify = user?.role === 'super_admin' || user?.role === 'admin';
    const [statusNote, setStatusNote] = useState('');
    const [statusErrors, setStatusErrors] = useState<Record<string, string>>({});
    const [pendingStatus, setPendingStatus] = useState<string | null>(null);
    const [followNote, setFollowNote] = useState('');
    const [followFiles, setFollowFiles] = useState<File[]>([]);
    const [followErrors, setFollowErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const changeStatus = (status: string) => {
        setProcessing(true);
        setStatusErrors({});
        router.post(`/admin/pengaduan/${c.id}/status`, { status, note: statusNote }, {
            onError: (err) => setStatusErrors(err),
            onFinish: () => {
                setProcessing(false);
                setPendingStatus(null);
                setStatusNote('');
            },
        });
    };

    const submitFollowUp = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setFollowErrors({});
        router.post(`/admin/pengaduan/${c.id}/follow-up`, { note: followNote, files: followFiles }, {
            forceFormData: true,
            onError: (err) => setFollowErrors(err),
            onFinish: () => {
                setProcessing(false);
                setFollowNote('');
                setFollowFiles([]);
            },
        });
    };

    const statusActions: Record<string, { label: string; status: string; icon: React.ElementType; danger?: boolean }[]> = {
        SUBMITTED: [
            { label: 'Verifikasi', status: 'VERIFIED', icon: ClipboardCheck },
            { label: 'Tolak', status: 'REJECTED', icon: XCircle, danger: true },
        ],
        VERIFIED: [{ label: 'Proses', status: 'PROCESSING', icon: Hammer }],
        PROCESSING: [{ label: 'Selesaikan', status: 'COMPLETED', icon: CheckCircle2 }],
    };

    const actions = statusActions[c.status_value] ?? [];

    return (
        <AdminLayout>
            <Head title={`${c.ticket} — Pengaduan`} />

            <Link href="/admin/pengaduan" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-foreground">
                <ArrowLeft className="size-4" aria-hidden /> Kembali
            </Link>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-mono text-xl font-bold">{c.ticket}</h1>
                    <p className="mt-1 text-sm text-text-secondary">
                        Dilaporkan {c.submitted_at} · Kode tracking: <span className="font-mono">{c.tracking_code}</span>
                    </p>
                </div>
                <StatusBadge tone={c.tone} className="px-3 py-1 text-sm">{c.status}</StatusBadge>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                {actions.map((a) => (
                    <Button
                        key={a.status}
                        variant={a.danger ? 'destructive' : 'default'}
                        className="h-10 text-sm"
                        disabled={processing}
                        onClick={() => setPendingStatus(a.status)}
                    >
                        <a.icon className="mr-1.5 size-4" aria-hidden /> {a.label}
                    </Button>
                ))}
                {canNotify && c.phone && (
                    <a
                        href={`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Halo, Terima kasih sudah melaporkan pengaduan\n\nBerikut Nomor Tiket Dan Kode Tracking Anda :\nNomor Tiket   : ${c.ticket}\nKode Tracking : ${c.tracking_code}\n\nSilahkan cek Status Laporan anda secara berkala\nCek status : ${window.location.origin}/pengaduan/cek`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center rounded-lg bg-[#25D366] px-4 text-sm font-semibold text-white hover:brightness-95"
                    >
                        <MessageSquare className="mr-1.5 size-4" aria-hidden /> Kirim via WhatsApp
                    </a>
                )}
            </div>

            {pendingStatus && (
                <div className="mt-4 rounded-[12px] border border-border bg-white p-5">
                    <Label htmlFor="status-note" className="text-sm font-medium">
                        Catatan {pendingStatus === 'REJECTED' ? '(wajib)' : '(opsional)'}
                    </Label>
                    <Textarea id="status-note" rows={3} value={statusNote} onChange={(e) => setStatusNote(e.target.value)} className="mt-2" placeholder="Tuliskan catatan untuk pelapor…" />
                    {statusErrors.note && <p className="mt-1 text-[13px] text-danger">{statusErrors.note}</p>}
                    <div className="mt-3 flex gap-2">
                        <Button size="sm" disabled={processing} onClick={() => changeStatus(pendingStatus)}>
                            Konfirmasi
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setPendingStatus(null)}>
                            Batal
                        </Button>
                    </div>
                </div>
            )}

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Informasi Pelapor</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        {[
                            ['Nama', c.pelapor],
                            ['No. HP', c.phone],
                            ['Email', c.email],
                            ['Alamat', c.address],
                            ['Status', c.is_anonymous ? 'Anonim' : 'Terbuka'],
                        ].map(([label, value]) => (
                            <div key={label} className="grid grid-cols-[120px_1fr] gap-3">
                                <dt className="text-text-muted">{label}</dt>
                                <dd className="break-words">{value || '—'}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Informasi Pengaduan</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="grid grid-cols-[120px_1fr] gap-3">
                            <dt className="text-text-muted">Kategori</dt>
                            <dd>{c.category}</dd>
                        </div>
                        <div className="grid grid-cols-[120px_1fr] gap-3">
                            <dt className="text-text-muted">Judul</dt>
                            <dd className="font-medium">{c.title}</dd>
                        </div>
                        <div className="grid grid-cols-[120px_1fr] gap-3">
                            <dt className="text-text-muted">Lokasi</dt>
                            <dd>{c.location || '—'}</dd>
                        </div>
                        <div className="grid grid-cols-[120px_1fr] gap-3">
                            <dt className="text-text-muted">Deskripsi</dt>
                            <dd className="whitespace-pre-line leading-relaxed">{c.description}</dd>
                        </div>
                    </dl>
                </section>
            </div>

            <section className="mt-6 rounded-[12px] border border-border bg-white p-5 lg:p-6">
                <h2 className="font-semibold">Bukti Pengaduan</h2>
                {c.evidence.length === 0 ? (
                    <p className="mt-3 text-sm text-text-muted">Tidak ada bukti dilampirkan.</p>
                ) : (
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {c.evidence.map((f) => (
                            <li key={f.url}>
                                <FileThumb file={f} />
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <div className="mt-6 grid gap-6 xl:grid-cols-2">
                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Timeline</h2>
                    <ol className="mt-4 space-y-4">
                        {c.histories.map((h, i) => (
                            <li key={i} className="flex gap-3">
                                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" aria-hidden />
                                <div>
                                    <p className="text-sm font-medium">{h.status}</p>
                                    <p className="text-[13px] text-text-muted">{h.changed_at}{h.admin ? ` · ${h.admin}` : ''}</p>
                                    {h.note && <p className="mt-1 text-sm leading-relaxed text-text-secondary">{h.note}</p>}
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Respons & Tindak Lanjut</h2>

                    <form onSubmit={submitFollowUp} className="mt-4">
                        <Label htmlFor="follow-note" className="text-sm font-medium">Catatan Respons *</Label>
                        <Textarea id="follow-note" rows={3} value={followNote} onChange={(e) => setFollowNote(e.target.value)} className="mt-2" placeholder="Berikan respons atau catatan tindak lanjut…" />
                        {followErrors.note && <p className="mt-1 text-[13px] text-danger">{followErrors.note}</p>}

                        <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-dashed border-border bg-background px-4 py-4 text-sm text-text-secondary hover:border-primary">
                            <FileUp className="size-4" aria-hidden /> + Unggah Bukti Tindak Lanjut
                            <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" multiple className="sr-only" onChange={(e) => setFollowFiles(Array.from(e.target.files ?? []))} />
                        </label>
                        {followErrors.files && <p className="mt-1 text-[13px] text-danger">{followErrors.files}</p>}
                        {followErrors['files.0'] && <p className="mt-1 text-[13px] text-danger">{followErrors['files.0']}</p>}

                        {followFiles.length > 0 && (
                            <ul className="mt-3 space-y-1.5">
                                {followFiles.map((f, i) => (
                                    <li key={i} className="truncate rounded-md bg-background px-3 py-1.5 text-[13px] text-text-secondary">{f.name}</li>
                                ))}
                            </ul>
                        )}

                        <Button type="submit" className="mt-4 h-10 text-sm" disabled={processing}>
                            Simpan Respons
                        </Button>
                    </form>

                    {c.follow_ups.length > 0 && (
                        <>
                            <h3 className="mt-6 text-[13px] font-semibold uppercase tracking-wide text-text-muted">Bukti Sebelumnya</h3>
                            <ul className="mt-3 flex flex-wrap gap-2">
                                {c.follow_ups.map((f) => (
                                    <li key={f.url}>
                                        <FileThumb file={f} />
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}