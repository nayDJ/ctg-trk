import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { CheckCheck, Mail, MailOpen, Trash2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import { toast } from '@/components/ToastProvider';
import { Button } from '@/components/ui/button';
import { ConfirmDelete } from '@/components/ui/confirm-delete';

interface Message {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

export default function Messages({ messages }: { messages: Message[] }) {
    const [selected, setSelected] = useState<Message | null>(null);

    const unread = messages.filter((m) => !m.is_read).length;

    const markRead = (m: Message) => {
        router.post(`/admin/pesan/${m.id}/baca`, {}, { preserveScroll: true });
    };

    const remove = (m: Message) => {
        router.delete(`/admin/pesan/${m.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.add({ type: 'success', description: 'Pesan dihapus.' });
                setSelected(null);
            },
        });
    };

    return (
        <AdminLayout>
            <Head title="Pesan Masuk" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Pesan Masuk</h1>
                {unread > 0 && (
                    <span className="rounded-full bg-primary-light px-3 py-1 text-sm font-medium text-primary">{unread} belum dibaca</span>
                )}
            </div>

            {messages.length === 0 ? (
                <p className="mt-6 rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                    Belum ada pesan masuk.
                </p>
            ) : (
                <div className="mt-6 grid gap-4 lg:grid-cols-5">
                    <ul className="space-y-2 lg:col-span-2">
                        {messages.map((m) => (
                            <li key={m.id}>
                                <button
                                    type="button"
                                    onClick={() => setSelected(m)}
                                    className={`w-full rounded-[10px] border p-4 text-left transition-colors ${
                                        selected?.id === m.id ? 'border-primary bg-primary-light/40' : 'border-border bg-white hover:bg-muted/50'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className={`truncate text-sm font-medium ${m.is_read ? 'text-text-secondary' : 'text-on-surface'}`}>
                                            {m.subject}
                                        </span>
                                        {!m.is_read && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Belum dibaca" />}
                                    </div>
                                    <p className="mt-1 text-[13px] text-text-muted">
                                        {m.name} — {new Date(m.created_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                    </p>
                                </button>
                            </li>
                        ))}
                    </ul>

                    <div className="rounded-[12px] border border-border bg-white p-6 lg:col-span-3">
                        {selected ? (
                            <div>
                                <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                                    <div>
                                        <h2 className="text-lg font-bold">{selected.subject}</h2>
                                        <p className="mt-1 text-[13px] text-text-muted">
                                            {selected.name} ({selected.email})
                                            <br />
                                            {new Date(selected.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}
                                        </p>
                                    </div>
                                    {!selected.is_read && (
                                        <Button variant="outline" onClick={() => markRead(selected)} className="h-9 shrink-0 text-sm">
                                            <CheckCheck className="mr-1.5 size-4" aria-hidden /> Tandai dibaca
                                        </Button>
                                    )}
                                </div>
                                <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-text-secondary">{selected.message}</p>
                                <div className="mt-6 flex justify-end">
                                    <ConfirmDelete title="Hapus Pesan" description={`Pesan "${selected.subject}" akan dihapus permanen.`} onConfirm={() => remove(selected)}>
                                    <Button variant="outline" className="h-9 text-sm text-danger hover:bg-danger/10">
                                        <Trash2 className="mr-1.5 size-4" aria-hidden /> Hapus
                                    </Button>
                                </ConfirmDelete>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <Mail className="size-8 text-text-muted" aria-hidden />
                                <p className="mt-3 text-sm text-text-secondary">Pilih pesan untuk membacanya.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {messages.length === 0 && (
                <div className="mt-4 flex items-center gap-2 text-sm text-text-muted">
                    <MailOpen className="size-4" aria-hidden /> Semua pesan sudah dibersihkan.
                </div>
            )}
        </AdminLayout>
    );
}