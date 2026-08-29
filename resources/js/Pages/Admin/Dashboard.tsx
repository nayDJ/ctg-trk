import { Head, Link, router, usePage } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { useEffect } from 'react';
import { Pie, PieChart, Label, Sector } from 'recharts';
import type { PieSectorDataItem } from 'recharts';
import { FilePlus2, Globe, Mail, Settings2, FileSearch, Inbox, AlertCircle, Clock, CheckCircle2, FileText, Award, MapPin, FolderOpen } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import StatusBadge from '@/components/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ToastProvider';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from '@/components/ui/chart';

const chartConfig = {
    total: { label: 'Jumlah' },
    'Diterima': { label: 'Diterima', color: 'var(--chart-5)' },
    'Terverifikasi': { label: 'Terverifikasi', color: 'var(--chart-2)' },
    'Sedang Diproses': { label: 'Sedang Diproses', color: 'var(--chart-3)' },
    'Selesai': { label: 'Selesai', color: 'var(--chart-1)' },
    'Ditolak': { label: 'Ditolak', color: 'var(--chart-4)' },
} satisfies ChartConfig;

interface Row {
    id: number;
    ticket: string;
    pelapor: string;
    category: string | null;
    status: string;
    tone: string;
    submitted_at: string;
}

interface ContentStats {
    berita: number;
    pejabat: number;
    kelurahan: number;
    dokumen: number;
    pesan_belum_dibaca: number;
    permohonan_baru: number;
}

interface Props {
    stats: { total: number; new: number; processing: number; completed: number; monthly: { month: string; total: number }[]; content: ContentStats; daily_status: { status: string; total: number }[]; daily_total: number };
    recent: Row[];
    unhandled: Row[];
}

// DS 28: maks 4 KPI + pengaduan terbaru + grafik. Data agregat di-cache Redis 60 detik (PRD 12.1).
export default function Dashboard({ stats, recent, unhandled }: Props) {
    const { props } = usePage();
    const role = (props.auth as { user?: { role?: string; name?: string } } | undefined)?.user?.role;
    const name = (props.auth as { user?: { name?: string } } | undefined)?.user?.name;
    const canOperate = role !== 'user';
    // ponytail: guard non-array dari server/cache lama — recharts crash kalau data bukan array
    const monthly = Array.isArray(stats.monthly) ? stats.monthly : [];
    // ponytail: polling ringan — angka berjalan otomatis tanpa refresh manual
    useEffect(() => {
        const id = setInterval(() => {
            router.reload({ only: ['stats', 'recent', 'unhandled'] });
        }, 30_000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const flash = (props.flash as { success?: string | null })?.success;
        if (flash) toast.add({ description: flash });
    }, []);

    const hour = new Date().getHours();
    const greet = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 19 ? 'Selamat sore' : 'Selamat malam';

    // Warna ikon memakai token desain (DS 4-5), senada StatusBadge; angka tetap gelap agar terbaca.
    const kpis = [
        { label: 'Total Pengaduan', value: stats.total, href: '/admin/pengaduan', icon: Inbox, iconClass: 'bg-primary-light text-primary' },
        { label: 'Pengaduan Baru', value: stats.new, href: '/admin/pengaduan', icon: AlertCircle, iconClass: 'bg-warning-bg text-warning' },
        { label: 'Sedang Diproses', value: stats.processing, href: '/admin/pengaduan', icon: Clock, iconClass: 'bg-info-bg text-info' },
        { label: 'Selesai', value: stats.completed, href: '/admin/pengaduan', icon: CheckCircle2, iconClass: 'bg-success-bg text-success' },
    ];

    const shortcuts = [
        { label: 'Tambah Berita', href: '/admin/berita', icon: FilePlus2, show: true },
        { label: 'Lihat Pesan', href: '/admin/pesan', icon: Mail, show: canOperate },
        { label: 'Permohonan PPID', href: '/admin/permohonan-info', icon: FileSearch, show: canOperate },
        { label: 'Pengaturan', href: '/admin/profil-pengaturan', icon: Settings2, show: true },
        { label: 'Lihat Website', href: '/', icon: Globe, show: true, external: true },
    ].filter((s) => s.show);

    const contentCards = [
        { label: 'Berita', value: stats.content.berita, href: '/admin/berita', icon: FileText, iconClass: 'bg-primary-light text-primary' },
        { label: 'Pejabat', value: stats.content.pejabat, href: '/admin/pejabat', icon: Award, iconClass: 'bg-info-bg text-info' },
        { label: 'Kelurahan', value: stats.content.kelurahan, href: '/admin/kelurahan', icon: MapPin, iconClass: 'bg-success-bg text-success' },
        { label: 'Dokumen PPID', value: stats.content.dokumen, href: '/admin/dokumen-ppid', icon: FolderOpen, iconClass: 'bg-warning-bg text-warning' },
        ...(canOperate ? [
            { label: 'Pesan Belum Dibaca', value: stats.content.pesan_belum_dibaca, href: '/admin/pesan', icon: Mail, iconClass: 'bg-danger-bg text-danger' },
            { label: 'Permohonan Baru', value: stats.content.permohonan_baru, href: '/admin/permohonan-info', icon: FileSearch, iconClass: 'bg-warning-bg text-warning' },
        ] : []),
    ];

    return (
        <AdminLayout>
            <Head title="Dashboard" />

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">{greet}, {name ?? 'Admin'}</h1>
                    <p className="mt-1 text-[13px] text-text-muted">Ringkasan layanan Kecamatan Tarakan Tengah</p>
                </div>
                <p className="hidden text-[13px] text-text-muted sm:block">Diperbarui otomatis · 60 detik</p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
                {shortcuts.map((s) => (
                    <Link
                        key={s.label}
                        href={s.href}
                        target={s.external ? '_blank' : undefined}
                        className="inline-flex items-center gap-2 rounded-[10px] border border-border bg-white px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary"
                    >
                        <s.icon className="size-4" aria-hidden /> {s.label}
                    </Link>
                ))}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpis.map((k) => (
                    <Link
                        key={k.label}
                        href={k.href}
                        className="flex min-h-[110px] flex-col justify-between rounded-[14px] border border-border bg-white p-5 transition-colors hover:border-primary hover:shadow-sm"
                    >
                        <span className={`flex size-11 items-center justify-center rounded-xl ${k.iconClass}`}>
                            <k.icon className="size-5" aria-hidden />
                        </span>
                        <div>
                            <p className="text-3xl font-bold tabular-nums">{k.value}</p>
                            <p className="mt-1 text-[13px] text-text-secondary">{k.label}</p>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="mt-8 flex items-center justify-between">
                <h2 className="font-semibold">Kelola Konten</h2>
                <p className="text-[13px] text-text-muted">Klik kartu untuk mengelola modul</p>
            </div>

            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {contentCards.map((k) => (
                    <Link
                        key={k.label}
                        href={k.href}
                        className="flex min-h-[100px] flex-col justify-between rounded-[14px] border border-border bg-white p-4 transition-colors hover:border-primary hover:shadow-sm"
                    >
                        <span className={`flex size-10 items-center justify-center rounded-lg ${k.iconClass}`}>
                            <k.icon className="size-5" aria-hidden />
                        </span>
                        <div>
                            <p className="text-2xl font-bold tabular-nums">{k.value}</p>
                            <p className="mt-0.5 text-[13px] text-text-secondary">{k.label}</p>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_400px]">
                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Pengaduan Terbaru</h2>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-border text-[13px] text-text-muted">
                                    <th className="pb-3 font-medium">Tiket</th>
                                    <th className="pb-3 font-medium">Pelapor</th>
                                    <th className="pb-3 font-medium">Kategori</th>
                                    <th className="pb-3 font-medium">Status</th>
                                    <th className="pb-3 font-medium">Tanggal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {recent.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-text-secondary">
                                            Belum ada pengaduan.
                                        </td>
                                    </tr>
                                ) : (
                                    recent.map((r) => (
                                        <tr key={r.id}>
                                            <td className="py-3 font-mono text-[13px]">{r.ticket}</td>
                                            <td className="py-3">{r.pelapor}</td>
                                            <td className="py-3 text-text-secondary">{r.category}</td>
                                            <td className="py-3">
                                                <StatusBadge tone={r.tone}>{r.status}</StatusBadge>
                                            </td>
                                            <td className="py-3 text-text-secondary">{r.submitted_at}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="rounded-[12px] border border-border bg-white p-5 lg:p-6">
                    <h2 className="font-semibold">Status Pengaduan</h2>
                    <p className="mt-1 text-[13px] text-text-muted">Hari ini</p>
                    <div className="mt-4">
                        {(stats.daily_status ?? []).length === 0 ? (
                            <Skeleton className="h-64 w-full" />
                        ) : (
                            <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[280px]">
                                <PieChart accessibilityLayer>
                                    <ChartTooltip
                                        content={
                                            <ChartTooltipContent
                                                className="min-w-40 gap-2.5"
                                                formatter={(value, name) => (
                                                    <div className="flex w-full items-center justify-between gap-2">
                                                        <div className="flex items-center gap-1.5">
                                                            <div
                                                                className="h-2.5 w-2.5 shrink-0 rounded-xs bg-(--color-bg)"
                                                                style={
                                                                    {
                                                                        '--color-bg': `var(--color-${name})`,
                                                                    } as React.CSSProperties
                                                                }
                                                            />
                                                            <span className="text-muted-foreground">
                                                                {chartConfig[name as keyof typeof chartConfig]?.label || name}
                                                            </span>
                                                        </div>
                                                        <span className="text-foreground font-semibold tabular-nums">
                                                            {Number(value).toLocaleString()}
                                                        </span>
                                                    </div>
                                                )}
                                            />
                                        }
                                    />
                                    <ChartLegend content={<ChartLegendContent nameKey="status" />} className="-translate-y-2" />
                                    <Pie
                                        data={(stats.daily_status ?? []).map((d) => ({
                                            ...d,
                                            fill: `var(--color-${d.status})`,
                                        }))}
                                        dataKey="total"
                                        nameKey="status"
                                        innerRadius={55}
                                        cornerRadius={5}
                                        paddingAngle={3}
                                        stroke="var(--background)"
                                        strokeWidth={3}
                                        activeShape={({ outerRadius = 0, ...props }: PieSectorDataItem) => (
                                            <g>
                                                <Sector {...props} outerRadius={outerRadius + 10} />
                                            </g>
                                        )}
                                    >
                                        <Label
                                            content={({ viewBox }) => {
                                                if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                                                    return (
                                                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                                                            <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-2xl font-bold tabular-nums">
                                                                {(stats.daily_total ?? 0).toLocaleString()}
                                                            </tspan>
                                                            <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className="fill-muted-foreground text-xs">
                                                                Hari Ini
                                                            </tspan>
                                                        </text>
                                                    );
                                                }
                                            }}
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        )}
                    </div>
                </section>
            </div>

            <section className="mt-6 rounded-[12px] border border-border bg-white p-5 lg:p-6">
                <h2 className="font-semibold">Belum Ditindaklanjuti</h2>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-border text-[13px] text-text-muted">
                                <th className="pb-3 font-medium">Tiket</th>
                                <th className="pb-3 font-medium">Pelapor</th>
                                <th className="pb-3 font-medium">Kategori</th>
                                <th className="pb-3 font-medium">Status</th>
                                <th className="pb-3 font-medium">Tanggal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {unhandled.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-text-secondary">
                                        Semua pengaduan sudah ditindaklanjuti.
                                    </td>
                                </tr>
                            ) : (
                                unhandled.map((r) => (
                                    <tr key={r.id}>
                                        <td className="py-3 font-mono text-[13px]">{r.ticket}</td>
                                        <td className="py-3">{r.pelapor}</td>
                                        <td className="py-3 text-text-secondary">{r.category}</td>
                                        <td className="py-3">
                                            <StatusBadge tone={r.tone}>{r.status}</StatusBadge>
                                        </td>
                                        <td className="py-3 text-text-secondary">{r.submitted_at}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </AdminLayout>
    );
}
