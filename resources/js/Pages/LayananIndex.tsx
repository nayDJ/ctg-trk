import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Clock } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface ServiceItem {
    name: string;
    slug: string;
    description: string;
    estimated_time: string | null;
}

export default function LayananIndex({ services }: { services: ServiceItem[] }) {
    return (
        <PublicLayout>
            <Head title="Layanan" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Layanan Kecamatan</h1>
                    <p className="mt-2 text-text-secondary">Daftar layanan yang tersedia di Kecamatan Tarakan Tengah.</p>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                {services.length === 0 ? (
                    <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                        Belum ada layanan.
                    </p>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {services.map((service) => (
                            <Link
                                key={service.slug}
                                href={`/layanan/${service.slug}`}
                                className="group rounded-[12px] border border-border bg-white p-6 transition-shadow hover:shadow-md"
                            >
                                <h2 className="text-lg font-semibold group-hover:text-primary">{service.name}</h2>
                                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-secondary">{service.description}</p>
                                {service.estimated_time ? (
                                    <p className="mt-4 flex items-center gap-1.5 text-[13px] text-text-muted">
                                        <Clock className="size-3.5" aria-hidden /> {service.estimated_time}
                                    </p>
                                ) : null}
                                <span className="mt-4 flex items-center gap-1 text-sm font-medium text-primary">
                                    Persyaratan & Alur <ArrowRight className="size-4" aria-hidden />
                                </span>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}