import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { BarChart3, Inbox, FileSearch, Mail, ScrollText, TrendingUp, TrendingDown } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, type ChartConfig } from '@/components/ui/chart';
import { Badge } from '@/components/reui/badge';
import StatusBadge from '@/components/StatusBadge';
import { Bar, BarChart, Line, LineChart, Pie, PieChart, Label, Sector, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';
import type { PieSectorDataItem } from 'recharts';
import AdminPagination from '@/components/AdminPagination';

interface SummaryItem {
    current: number;
    previous: number;
    change: number;
}

interface Summary {
    complaints: SummaryItem;
    info_requests: SummaryItem;
    messages: SummaryItem;
    audit_logs: SummaryItem;
}

interface CategoryData {
    name: string;
    total: number;
}

interface StatusData {
    status: string;
    total: number;
}

interface TrendData {
    period: string;
    complaints: number;
    info_requests: number;
}

interface MessageTrendData {
    period: string;
    total: number;
}

interface ComplaintRow {
    id: number;
    ticket: string;
    pelapor: string;
    category: string | null;
    status: string;
    tone: string;
    submitted_at: string;
}

interface PaginatedComplaints {
    data: ComplaintRow[];
    links: Array<{ url: string | null; label: string; active: boolean }>;
}

interface Props {
    period: string;
    summary: Summary;
    complaintByCategory: CategoryData[];
    complaintByStatus: StatusData[];
    complaintTrend: TrendData[];
    infoRequestByStatus: StatusData[];
    messageTrend: MessageTrendData[];
    recentComplaints: PaginatedComplaints;
}

const periods = [
    { key: 'daily', label: 'Harian' },
    { key: 'weekly', label: 'Mingguan' },
    { key: 'monthly', label: 'Bulanan' },
    { key: 'yearly', label: 'Tahunan' },
];

const statusChartConfig = {
    total: { label: 'Jumlah' },
    'Diterima': { label: 'Diterima', color: 'var(--chart-5)' },
    'Terverifikasi': { label: 'Terverifikasi', color: 'var(--chart-2)' },
    'Sedang Diproses': { label: 'Sedang Diproses', color: 'var(--chart-3)' },
    'Selesai': { label: 'Selesai', color: 'var(--chart-1)' },
    'Ditolak': { label: 'Ditolak', color: 'var(--chart-4)' },
} satisfies ChartConfig;

const categoryChartConfig = {
    total: {
        label: 'Jumlah',
        color: 'var(--chart-1)',
    },
} satisfies ChartConfig;

const trendChartConfig = {
    complaints: {
        label: 'Pengaduan',
        color: 'var(--chart-1)',
    },
    info_requests: {
        label: 'Info Request',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

const infoChartConfig = {
    total: {
        label: 'Jumlah',
        color: 'var(--chart-3)',
    },
} satisfies ChartConfig;

const messageChartConfig = {
    total: {
        label: 'Pesan',
        color: 'var(--chart-4)',
    },
} satisfies ChartConfig;

function ChangeBadge({ change }: { change: number }) {
    if (change === 0) return <Badge variant="outline" size="sm">0%</Badge>;
    if (change > 0) return <Badge variant="success-light" size="sm"><TrendingUp className="size-3" />{change}%</Badge>;
    return <Badge variant="destructive-light" size="sm"><TrendingDown className="size-3" />{Math.abs(change)}%</Badge>;
}

function SummaryCard({ title, icon: Icon, data }: { title: string; icon: React.ElementType; data: SummaryItem }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
                <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{data.current.toLocaleString()}</div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>vs periode lalu</span>
                    <ChangeBadge change={data.change} />
                </div>
            </CardContent>
        </Card>
    );
}

export default function Statistics({ period, summary, complaintByCategory, complaintByStatus, complaintTrend, infoRequestByStatus, messageTrend, recentComplaints }: Props) {
    const handlePeriodChange = (newPeriod: string) => {
        router.get(route('admin.statistics'), { period: newPeriod }, { preserveState: true });
    };

    return (
        <AdminLayout>
            <Head title="Statistik" />

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Statistik</h1>
                    <p className="mt-1 text-[13px] text-text-muted">Analitik data Kecamatan Tarakan Tengah</p>
                </div>
            </div>

            {/* Period Tabs */}
            <div className="mt-4 flex gap-1 rounded-lg bg-muted p-1">
                {periods.map((p) => (
                    <button
                        key={p.key}
                        type="button"
                        onClick={() => handlePeriodChange(p.key)}
                        className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                            period === p.key
                                ? 'bg-white text-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            {/* KPI Summary */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SummaryCard title="Pengaduan" icon={Inbox} data={summary.complaints} />
                <SummaryCard title="Info Request" icon={FileSearch} data={summary.info_requests} />
                <SummaryCard title="Pesan Masuk" icon={Mail} data={summary.messages} />
                <SummaryCard title="Audit Log" icon={ScrollText} data={summary.audit_logs} />
            </div>

            {/* Charts Row 1 */}
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {/* Complaint by Category */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Pengaduan per Kategori</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {complaintByCategory.length > 0 ? (
                            <ChartContainer config={categoryChartConfig} className="h-[300px]">
                                <BarChart
                                    data={complaintByCategory}
                                    layout="vertical"
                                    margin={{ left: -10, right: 20 }}
                                    barCategoryGap="30%"
                                >
                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                        width={120}
                                    />
                                    <XAxis
                                        type="number"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                        hide
                                    />
                                    <ChartTooltip
                                        cursor={false}
                                        content={<ChartTooltipContent indicator="dot" />}
                                    />
                                    <Bar dataKey="total" fill="var(--color-total)" radius={2} />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <p className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">Tidak ada data</p>
                        )}
                    </CardContent>
                </Card>

                {/* Complaint by Status (Pie) */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Status Pengaduan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {complaintByStatus.length > 0 ? (
                            <ChartContainer config={statusChartConfig} className="mx-auto aspect-square max-h-[300px]">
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
                                                                {statusChartConfig[name as keyof typeof statusChartConfig]?.label || name}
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
                                        data={complaintByStatus.map((d) => ({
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
                                                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle">
                                                            <tspan x={viewBox.cx} y={viewBox.cy - 6} className="fill-foreground text-2xl font-bold tabular-nums">
                                                                {complaintByStatus.reduce((sum, d) => sum + d.total, 0).toLocaleString()}
                                                            </tspan>
                                                            <tspan x={viewBox.cx} y={viewBox.cy + 14} className="fill-muted-foreground text-xs">
                                                                Total
                                                            </tspan>
                                                        </text>
                                                    );
                                                }
                                            }}
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        ) : (
                            <p className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">Tidak ada data</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row 2 */}
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {/* Trend Line */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Trend Pengaduan & Info Request</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {complaintTrend.length > 0 ? (
                            <ChartContainer config={trendChartConfig} className="h-[300px]">
                                <LineChart data={complaintTrend} margin={{ left: -10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="period"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis tickLine={false} tickMargin={10} axisLine={false} allowDecimals={false} />
                                    <ChartTooltip content={<ChartTooltipContent />} />
                                    <Legend />
                                    <Line type="monotone" dataKey="complaints" stroke="var(--color-complaints)" strokeWidth={2} dot={{ r: 4 }} name="Pengaduan" />
                                    <Line type="monotone" dataKey="info_requests" stroke="var(--color-info_requests)" strokeWidth={2} dot={{ r: 4 }} name="Info Request" />
                                </LineChart>
                            </ChartContainer>
                        ) : (
                            <p className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">Tidak ada data</p>
                        )}
                    </CardContent>
                </Card>

                {/* Info Request by Status */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Info Request per Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {infoRequestByStatus.length > 0 ? (
                            <ChartContainer config={infoChartConfig} className="h-[300px]">
                                <BarChart data={infoRequestByStatus} margin={{ left: -10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="status"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                    />
                                    <YAxis tickLine={false} tickMargin={10} axisLine={false} allowDecimals={false} />
                                    <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                                    <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <p className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">Tidak ada data</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Message Trend */}
            <div className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Trend Pesan Masuk</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {messageTrend.length > 0 ? (
                            <ChartContainer config={messageChartConfig} className="h-[250px]">
                                <BarChart data={messageTrend} margin={{ left: -10, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis
                                        dataKey="period"
                                        tickLine={false}
                                        tickMargin={10}
                                        axisLine={false}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <YAxis tickLine={false} tickMargin={10} axisLine={false} allowDecimals={false} />
                                    <ChartTooltip content={<ChartTooltipContent indicator="dot" />} />
                                    <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <p className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">Tidak ada data</p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Recent Complaints Table */}
            <div className="mt-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Pengaduan Terbaru</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px] text-left text-sm">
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
                                    {recentComplaints.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-text-secondary">Tidak ada data</td>
                                        </tr>
                                    ) : (
                                        recentComplaints.data.map((r) => (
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
                        {recentComplaints.links.length > 3 && (
                            <div className="mt-4">
                                <AdminPagination links={recentComplaints.links} />
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
