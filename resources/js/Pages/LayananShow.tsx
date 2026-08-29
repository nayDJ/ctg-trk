import { Head, Link } from '@inertiajs/react';
import { Clock, ExternalLink, FileCheck2, ListChecks } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface ServiceShow {
    name: string;
    description: string;
    requirements: string | null;
    procedure: string | null;
    estimated_time: string | null;
    form_url: string | null;
}

export default function LayananShow({ service }: { service: ServiceShow }) {
    const requirements = service.requirements?.split('\n').filter(Boolean) ?? [];
    const procedure = service.procedure?.split('\n').filter(Boolean) ?? [];

    return (
        <PublicLayout>
            <Head title={service.name} />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <p className="text-sm text-text-muted">
                        <Link href="/layanan" className="hover:text-primary">Layanan</Link> <span aria-hidden>/</span> {service.name}
                    </p>
                    <h1 className="mt-2 text-[28px] font-bold lg:text-[36px]">{service.name}</h1>
                </div>
            </div>

            <div className="mx-auto grid max-w-[1200px] gap-6 px-6 py-12 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <section className="rounded-[12px] border border-border bg-white p-6 lg:p-8">
                        <h2 className="text-lg font-semibold">Deskripsi</h2>
                        <p className="mt-3 text-[16px] leading-relaxed text-text-secondary">{service.description}</p>
                    </section>

                    {requirements.length > 0 ? (
                        <section className="rounded-[12px] border border-border bg-white p-6 lg:p-8">
                            <h2 className="flex items-center gap-2 text-lg font-semibold">
                                <FileCheck2 className="size-5 text-primary" aria-hidden /> Persyaratan
                            </h2>
                            <ul className="mt-4 space-y-2">
                                {requirements.map((item, i) => (
                                    <li key={i} className="text-[15px] leading-relaxed text-text-secondary">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}

                    {procedure.length > 0 ? (
                        <section className="rounded-[12px] border border-border bg-white p-6 lg:p-8">
                            <h2 className="flex items-center gap-2 text-lg font-semibold">
                                <ListChecks className="size-5 text-primary" aria-hidden /> Prosedur
                            </h2>
                            <ol className="mt-4 space-y-3">
                                {procedure.map((step, i) => (
                                    <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-text-secondary">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-[13px] font-semibold text-primary">
                                            {i + 1}
                                        </span>
                                        {step}
                                    </li>
                                ))}
                            </ol>
                        </section>
                    ) : null}
                </div>

                <aside className="space-y-4">
                    {service.estimated_time ? (
                        <div className="rounded-[12px] border border-border bg-white p-6">
                            <p className="flex items-center gap-2 text-sm font-medium">
                                <Clock className="size-4 text-primary" aria-hidden /> Estimasi Waktu
                            </p>
                            <p className="mt-2 text-sm text-text-secondary">{service.estimated_time}</p>
                        </div>
                    ) : null}
                    {service.form_url ? (
                        <Link
                            href={service.form_url}
                            className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-primary-dark"
                        >
                            Mulai Proses <ExternalLink className="size-4" aria-hidden />
                        </Link>
                    ) : null}
                </aside>
            </div>
        </PublicLayout>
    );
}