import { Head } from '@inertiajs/react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface AgendaItem {
    id: number;
    title: string;
    image_path: string | null;
    description: string | null;
    location: string | null;
    starts_at: string;
    ends_at: string | null;
}

export default function AgendaIndex({ agendas }: { agendas: AgendaItem[] }) {
    return (
        <PublicLayout>
            <Head title="Agenda" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Agenda</h1>
                    <p className="mt-2 text-text-secondary">Jadwal kegiatan dan acara resmi Kecamatan Tarakan Tengah.</p>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                {agendas.length === 0 ? (
                    <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                        Belum ada agenda.
                    </p>
                ) : (
                    <ul className="space-y-4">
                        {agendas.map((agenda) => (
                            <li key={agenda.id} className="rounded-[12px] border border-border bg-white p-6">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="flex-1">
                                        {agenda.image_path && (
                                            <img
                                                src={`/storage/${agenda.image_path}`}
                                                alt={agenda.title}
                                                className="mb-3 h-40 w-full rounded-lg object-cover sm:h-32 sm:w-48"
                                            />
                                        )}
                                        <h2 className="text-lg font-semibold">{agenda.title}</h2>
                                        {agenda.description ? <p className="mt-2 text-sm leading-relaxed text-text-secondary">{agenda.description}</p> : null}
                                        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-text-muted">
                                            {agenda.location ? (
                                                <span className="flex items-center gap-1.5">
                                                    <MapPin className="size-3.5" aria-hidden /> {agenda.location}
                                                </span>
                                            ) : null}
                                        </div>
                                    </div>
                                    <div className="shrink-0 rounded-lg bg-primary-light px-4 py-3 text-center">
                                        <p className="text-[13px] font-medium text-primary">
                                            {new Date(agenda.starts_at).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                        </p>
                                        <p className="mt-1 flex items-center justify-center gap-1 text-[13px] text-primary">
                                            <Clock className="size-3.5" aria-hidden />
                                            {new Date(agenda.starts_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </PublicLayout>
    );
}