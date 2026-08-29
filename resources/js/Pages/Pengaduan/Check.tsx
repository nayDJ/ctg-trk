import { Head, router } from '@inertiajs/react';
import { FileText, Search } from 'lucide-react';
import { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import StatusBadge from '@/components/StatusBadge';
import StatusTimeline from '@/components/StatusTimeline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface HistoryItem {
    status: string;
    tone: string;
    note: string | null;
    changed_at: string;
}

interface FollowUp {
    url: string;
    name: string;
    is_image: boolean;
}

interface Tracked {
    ticket: string;
    title: string;
    category: string;
    location: string | null;
    submitted_at: string;
    description: string;
    status: string;
    tone: string;
    histories: HistoryItem[];
    follow_ups: FollowUp[];
    evidence: FollowUp[];
}

const order = ['Diterima', 'Terverifikasi', 'Sedang Diproses', 'Selesai'];

export default function Check({ flash }: { flash?: { tracked?: Tracked | null } }) {
    const tracked = flash?.tracked ?? null;
    const [ticket, setTicket] = useState('');
    const [code, setCode] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post('/pengaduan/cek', { ticket, tracking_code: code }, {
            onError: (err) => setErrors(err),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <PublicLayout>
            <Head title="Cek Status Pengaduan" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Cek Status Pengaduan</h1>
                </div>
            </div>

            <div className="mx-auto grid max-w-[1200px] gap-10 px-6 py-12 lg:grid-cols-[420px_1fr]">
                <div>
                    <form onSubmit={submit} className="rounded-[12px] border border-border bg-white p-6" noValidate>
                        <div className="space-y-5">
                            <div>
                                <Label htmlFor="ticket" className="mb-1.5 block text-sm font-medium">
                                    Nomor Tiket <span aria-hidden className="text-danger">*</span>
                                </Label>
                                <Input id="ticket" value={ticket} onChange={(e) => setTicket(e.target.value)} placeholder="TT-20260818-XXXXXX" className="font-mono" />
                                {errors.ticket && <p className="mt-1 text-[13px] text-danger">{errors.ticket}</p>}
                            </div>
                            <div>
                                <Label htmlFor="code" className="mb-1.5 block text-sm font-medium">
                                    Kode Tracking <span aria-hidden className="text-danger">*</span>
                                </Label>
                                <Input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXXXX" className="font-mono uppercase" maxLength={6} />
                                {errors.tracking_code && <p className="mt-1 text-[13px] text-danger">{errors.tracking_code}</p>}
                            </div>
                        </div>
                        <Button type="submit" disabled={processing} className="mt-6 h-11 w-full text-sm font-semibold">
                            <Search className="mr-2 size-4" aria-hidden /> Cek Status
                        </Button>
                        <p className="mt-4 text-[13px] leading-relaxed text-text-muted">
                            Gunakan nomor tiket dan kode tracking yang diberikan setelah pengaduan berhasil dikirim.
                        </p>
                    </form>
                </div>

                <div>
                    {!tracked && (
                        <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                            Masukkan nomor tiket dan kode tracking untuk melihat perkembangan pengaduan.
                        </p>
                    )}

                    {tracked && (
                        <div className="rounded-[12px] border border-border bg-white p-6 lg:p-8">
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                                <div>
                                    <p className="text-[13px] text-text-muted">Nomor Tiket</p>
                                    <p className="mt-1 font-mono text-lg font-semibold">{tracked.ticket}</p>
                                </div>
                                <StatusBadge tone={tracked.tone} className="px-3 py-1 text-sm">
                                    {tracked.status}
                                </StatusBadge>
                            </div>

                            <h2 className="mt-6 text-xl font-semibold">{tracked.title}</h2>
                            <p className="mt-1 text-sm text-text-secondary">
                                {tracked.category}
                                {tracked.location && <> · {tracked.location}</>} · Dilaporkan {tracked.submitted_at}
                            </p>

                            <div className="mt-8 grid gap-8 lg:grid-cols-2">
                                <div className="min-w-0">
                                    <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">Perkembangan</h3>
                                    <div className="mt-4">
                                        <StatusTimeline
                                            order={order}
                                            currentStatus={tracked.status}
                                            steps={order
                                                .filter((label) => {
                                                    const pos = order.indexOf(label);
                                                    const currentPos = order.indexOf(tracked.status);
                                                    if (tracked.status === 'Ditolak') return pos === 0;
                                                    return true;
                                                })
                                                .map((label) => {
                                                    const hist = tracked.histories.find((h) => h.status === label);
                                                    return {
                                                        label,
                                                        date: hist?.changed_at ?? null,
                                                        note: hist?.note ?? null,
                                                        files: label === tracked.status ? tracked.follow_ups : [],
                                                    };
                                                })}
                                        />
                                    </div>
                                </div>

                                <div className="min-w-0">
                                    <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">Deskripsi</h3>
                                    <p className="mt-4 break-words text-sm leading-relaxed text-foreground">{tracked.description}</p>

                                    {tracked.evidence && tracked.evidence.length > 0 && (
                                        <div className="mt-4">
                                            <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">Bukti</h3>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {tracked.evidence.map((file, i) => (
                                                    file.is_image ? (
                                                        <a key={i} href={file.url} target="_blank" rel="noopener noreferrer">
                                                            <img src={file.url} alt={file.name} className="h-20 rounded-lg object-cover" />
                                                        </a>
                                                    ) : (
                                                        <a key={i} href={file.url} target="_blank" rel="noopener noreferrer"
                                                           className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted">
                                                            <FileText className="size-4" /> {file.name}
                                                        </a>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
