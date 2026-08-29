import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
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
    content_link: string | null;
    changed_at: string;
}

interface FileItem {
    url: string;
    name: string;
    is_image: boolean;
}

interface Tracked {
    ticket: string;
    name: string;
    email: string;
    request_type: string | null;
    details: string;
    submitted_at: string;
    status: string;
    tone: string;
    histories: HistoryItem[];
    follow_ups: FileItem[];
}

const order = ['Diterima', 'Sedang Diproses', 'Selesai'];

export default function Check({ flash }: { flash?: { tracked?: Tracked | null } }) {
    const tracked = flash?.tracked ?? null;
    const [ticket, setTicket] = useState('');
    const [code, setCode] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        router.post('/permohonan-info/cek', { ticket, tracking_code: code }, {
            onError: (err) => setErrors(err),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <PublicLayout>
            <Head title="Cek Status Permohonan" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Cek Status Permohonan</h1>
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
                                <Input id="ticket" value={ticket} onChange={(e) => setTicket(e.target.value)} placeholder="PI-20260819-XXXXXX" className="font-mono" />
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
                            Gunakan nomor tiket dan kode tracking yang diberikan setelah permohonan berhasil dikirim.
                        </p>
                    </form>
                </div>

                <div>
                    {!tracked && (
                        <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                            Masukkan nomor tiket dan kode tracking untuk melihat perkembangan permohonan.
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

                            <p className="mt-6 text-sm text-text-secondary">
                                Pemohon: {tracked.name} ({tracked.email}) · Diajukan {tracked.submitted_at}
                                {tracked.request_type && <> · {tracked.request_type}</>}
                            </p>

                            <div className="mt-8 grid gap-8 lg:grid-cols-2">
                                <div>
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
                                                        contentLink: hist?.content_link ?? null,
                                                        files: label === tracked.status ? tracked.follow_ups : [],
                                                    };
                                                })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">Rincian Permohonan</h3>
                                    <p className="mt-4 text-sm leading-relaxed text-foreground">{tracked.details}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </PublicLayout>
    );
}
