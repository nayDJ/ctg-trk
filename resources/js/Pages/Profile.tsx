import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import ImageAccordion from '@/components/ImageAccordion';

interface VillageItem {
    name: string;
    leader_name: string | null;
    description: string | null;
    photo: string | null;
}

function contentFor(section: string, profile: Record<string, string>) {
    const misiList = profile.misi?.split('\n').filter(Boolean) ?? [];
    const map: Record<string, { heading: string; body: string[]; list?: string[]; image?: string }> = {
        tentang: { heading: 'Tentang Kecamatan', body: profile.tentang?.split('\n\n').filter(Boolean) ?? [] },
        visi: { heading: 'Visi & Misi', body: [profile.visi ?? ''], list: misiList },
        struktur: { heading: 'Struktur Organisasi', body: [], image: profile.struktur_organisasi_img ?? undefined },
        kelurahan: { heading: 'Kelurahan', body: [] },
    };
    return map[section] ?? map.tentang;
}

export default function Profile({ profile, section, villages }: { profile: Record<string, string>; section: string; villages: VillageItem[] }) {
    const current = contentFor(section, profile);

    return (
        <PublicLayout>
            <Head title={current.heading} />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">{current.heading}</h1>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                {section === 'kelurahan' ? (
                    villages.length > 0 ? (
                        <ImageAccordion villages={villages} />
                    ) : (
                        <p className="text-text-secondary">Belum ada data kelurahan.</p>
                    )
                ) : (
                    <article className="rounded-[12px] border border-border bg-white p-6 lg:p-10">
                        {current.image ? (
                            <img src={current.image} alt={current.heading} className="w-full rounded-lg border border-border" />
                        ) : null}
                        {current.body.map((paragraph, i) => (
                            <p key={i} className="whitespace-pre-line text-[16px] leading-relaxed text-text-secondary">
                                {paragraph}
                            </p>
                        ))}
                        {current.list?.length ? (
                            <ul className="mt-4 space-y-2">
                                {current.list.map((item, i) => (
                                    <li key={i} className="text-[16px] leading-relaxed text-text-secondary">
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </article>
                )}
            </div>
        </PublicLayout>
    );
}