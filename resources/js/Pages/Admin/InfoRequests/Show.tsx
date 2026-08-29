import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, FileUp, Hammer, XCircle } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import FileThumb from '@/components/FileThumb';
import StatusBadge from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface HistoryItem {
    status: string;
    tone: string;
    note: string | null;
    content_link: string | null;
    admin: string | null;
    changed_at: string;
}

interface FileItem {
    url: string;
    name: string;
    is_image: boolean;
}

interface Props {
    request: {
        id: number;
        ticket: string;
        tracking_code: string;
        name: string;
        email: string;
        phone: string | null;
        request_type: string | null;
        details: string;
        status: string;
        tone: string;
        status_value: string;
        submitted_at: string;
        handler: string | null;
        histories: HistoryItem[];
        follow_ups: FileItem[];
    };
}

export default function InfoRequestShow({ request: r }: Props) {
    const [statusNote, setStatusNote] = useState('');
    const [contentLink, setContentLink] = useState('');
    const [followFiles, setFollowFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pendingStatus, setPendingStatus] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);

    const changeStatus = (status: string) => {
        setProcessing(true);
        setErrors({});
        router.post(`/admin/permohonan-info/${r.id}/status`, { status, note: statusNote, content_link: contentLink, files: followFiles }, {
            onError: (err) => setErrors(err),
            onFinish: () => {
                setProcessing(false);
                setPendingStatus(null);
                setStatusNote('');
                setContentLink('');
                setFollowFiles([]);
            },
        });
    };

    const actions: Record<string, { label: string; status: string; icon: React.ElementType; danger?: boolean }[]> = {
        SUBMITTED: [
            { label: 'Proses', status: 'PROCESSING', icon: Hammer },
            { label: 'Tolak', status: 'REJECTED', icon: XCircle, danger: true },
        ],
        PROCESSING: [{ label: 'Selesaikan', status: 'COMPLETED', icon: CheckCircle2 }],
    };

    const currentActions = actions[r.status_value] ?? [];

    return (
        <AdminLayout>
            <Head title={`${r.ticket} — Permohonan Info`} />

            <Link href="/admin/permohonan-info" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-foreground">
                <ArrowLeft className="size-4" aria-hidden /> Kembali
            </Link>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="font-mono text-xl font-bold">{r.ticket}</h1>
                    <p className="mt-1 text-sm text-text-secondary">
                        Diajukan {r.submitted_at} · Kode tracking: <span className="font-mono">{r.tracking_code}</span>
                    </p>
                </div>
                <StatusBadge tone={r.tone} className="px-3 py-1 text-sm">{r.status}</StatusBadge>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                {currentActions.map((a) => (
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
            </div>

            {pendingStatus && (
                <div className="mt-4 rounded-[12px] border border-border bg-white p-5">
                    <Label htmlFor="status-note" className="text-sm font-medium">
                        Catatan {pendingStatus === 'REJECTED' ? '(wajib)' : '(opsional)'}
                    </Label>
                    <Textarea id="status-note" rows={3} value={statusNote} onChange={(e) => setStatusNote(e.target.value)} className="mt-2" placeholder="Tuliskan catatan untuk pemohon…" />
                    {errors.note && <p className="mt-1 text-[13px] text-danger">{errors.note}</p>}
                    {pendingStatus === 'PROCESSING' && (
                        <div className="mt-4">
                            <Label htmlFor="content-link" className="text-sm font-medium">Link Konten (opsional)</Label>
                            <Input
                                id="content-link"
                                type="url"
                                value={contentLink}
                                onChange={(e) => setContentLink(e.target.value)}
                                className="mt-2"
                                placeholder="https://…"
                            />
                            {errors.content_link && <p className="mt-1 text-[13px] text-danger">{errors.content_link}</p>}
                        </div>
                    )}
                    {pendingStatus === 'PROCESSING' && (
                        <div className="mt-4">
                            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-dashed border-border bg-background px-4 py-4 text-sm text-text-secondary hover:border-primary">
                                <FileUp className="size-4" aria-hidden /> + Unggah Berkas Tindak Lanjut
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
                                    multiple
                                    className="sr-only"
                                    onChange={(e) => setFollowFiles(Array.from(e.target.files ?? []))}
                                />
                            </label>
                            {errors.files && <p className="mt-1 text-[13px] text-danger">{errors.files}</p>}
                            {errors['files.0'] && <p className="mt-1 text-[13px] text-danger">{errors['files.0']}</p>}
                            {followFiles.length > 0 && (
                                <ul className="mt-3 space-y-1.5">
                                    {followFiles.map((f, i) => (
                                        <li key={i} className="truncate rounded-md bg-background px-3 py-1.5 text-[13px] text-text-secondary">{f.name}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}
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
                    <h2 className="font-semibold">Data Pemohon</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        {[
                            ['Nama', r.name],
                            ['Email', r.email],
                            ['No. HP', r.phone],
                            ['Jenis Informasi', r.request_type],
                            ['Ditangani oleh', r.handler],
                        ].map(([label, value]) => (
                            <div key={label} className="grid grid-cols-[140px_1fr] gap-3">
                                <dt className="text-text-muted">{label}</dt>
                                <dd className="break-words">{value || '—'}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Rincian Permohonan</h2>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div className="grid grid-cols-[140px_1fr] gap-3">
                            <dt className="text-text-muted">Status</dt>
                            <dd>{r.status}</dd>
                        </div>
                        <div className="grid grid-cols-[140px_1fr] gap-3">
                            <dt className="text-text-muted">Rincian</dt>
                            <dd className="whitespace-pre-line leading-relaxed">{r.details}</dd>
                        </div>
                    </dl>
                </section>
            </div>

            {r.follow_ups.length > 0 && (
                <section className="mt-6 rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Berkas Tindak Lanjut</h2>
                    <ul className="mt-4 flex flex-wrap gap-3">
                        {r.follow_ups.map((f) => (
                            <li key={f.url}>
                                <FileThumb file={f} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <section className="mt-6 rounded-[12px] border border-border bg-white p-5 lg:p-6">
                <h2 className="font-semibold">Timeline</h2>
                <ol className="mt-4 space-y-4">
                    {r.histories.map((h, i) => (
                        <li key={i} className="flex gap-3">
                            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" aria-hidden />
                            <div>
                                <p className="text-sm font-medium">{h.status}</p>
                                <p className="text-[13px] text-text-muted">{h.changed_at}{h.admin ? ` · ${h.admin}` : ''}</p>
                                {h.note && <p className="mt-1 text-sm leading-relaxed text-text-secondary">{h.note}</p>}
                                {h.content_link && (
                                    <a
                                        href={h.content_link}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1 inline-block break-words text-sm font-medium text-primary hover:underline"
                                    >
                                        {h.content_link}
                                    </a>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
        </AdminLayout>
    );
}