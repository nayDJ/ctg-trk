import { Head } from '@inertiajs/react';
import { Download, FileText } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface PpidDocument {
    id: number;
    title: string;
    category: string | null;
    file_url: string;
}

export default function PpidDocuments({ documents }: { documents: PpidDocument[] }) {
    const groups = documents.reduce<Record<string, PpidDocument[]>>((acc, doc) => {
        const key = doc.category ?? 'Umum';
        (acc[key] ??= []).push(doc);
        return acc;
    }, {});

    return (
        <PublicLayout>
            <Head title="Dokumen PPID" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Dokumen PPID</h1>
                    <p className="mt-2 text-text-secondary">
                        Daftar dokumen informasi publik Kecamatan Tarakan Tengah sesuai Undang-Undang Keterbukaan Informasi Publik.
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                {documents.length === 0 ? (
                    <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                        Belum ada dokumen.
                    </p>
                ) : (
                    <div className="space-y-10">
                        {Object.entries(groups).map(([category, docs]) => (
                            <div key={category}>
                                <h2 className="mb-4 text-xl font-bold text-primary">{category}</h2>
                                <div className="divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-white">
                                    {docs.map((doc) => (
                                        <div key={doc.id} className="flex items-center justify-between gap-4 px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <FileText className="size-5 shrink-0 text-primary" aria-hidden />
                                                <span className="font-medium">{doc.title}</span>
                                            </div>
                                            <a
                                                href={doc.file_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex shrink-0 items-center gap-1.5 rounded px-3 py-2 text-sm font-medium text-primary hover:bg-primary-light"
                                            >
                                                <Download className="size-4" aria-hidden /> Unduh
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}