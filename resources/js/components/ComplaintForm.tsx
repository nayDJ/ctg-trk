import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CameraCapture from '@/components/CameraCapture';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface Category {
    id: number;
    name: string;
}

function FilePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
    const isImage = file.type.startsWith('image/');
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (!isImage) return;
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file, isImage]);

    if (!isImage) {
        return (
            <div className="flex w-fit items-center justify-between gap-3 rounded-[8px] border border-border bg-background px-3 py-2 text-sm">
                <span className="truncate text-text-secondary">{file.name}</span>
                <button
                    type="button"
                    className="ml-3 text-text-muted hover:text-danger"
                    onClick={onRemove}
                    aria-label={`Hapus ${file.name}`}
                >
                    <X className="size-4" />
                </button>
            </div>
        );
    }

    return (
        <div className="relative w-fit">
            <img src={preview ?? undefined} alt={file.name} className="h-24 w-32 rounded-[8px] border border-border object-cover" />
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Hapus ${file.name}`}
                className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-danger text-white shadow-sm hover:bg-danger/90"
            >
                <X className="size-3" />
            </button>
            <span className="mt-1 block w-32 truncate text-[11px] text-text-muted">{file.name}</span>
        </div>
    );
}

export default function ComplaintForm({ categories }: { categories: Category[] }) {
    const [data, setData] = useState({
        name: '',
        phone: '',
        email: '',
        address: '',
        is_anonymous: false,
        category_id: '',
        title: '',
        description: '',
        location: '',
    });
    const [files, setFiles] = useState<File[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [cameraOpen, setCameraOpen] = useState(false);

    const set = (key: string, value: string | boolean) => {
        setData((d) => ({ ...d, [key]: value }));
    };

    const handleCapture = (file: File) => {
        setFiles((prev) => [...prev, file].slice(0, 5));
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        router.post('/pengaduan/buat', { ...data, evidence: files }, {
            forceFormData: true,
            onError: (err) => setErrors(err),
            onFinish: () => setProcessing(false),
        });
    };

    const field = (name: string, label: string, required = true, hint?: string) => (
        <div>
            <Label htmlFor={name} className="mb-1.5 block text-sm font-medium">
                {label} {required && <span aria-hidden className="text-danger">*</span>}
            </Label>
            <Input id={name} value={data[name as keyof typeof data] as string} onChange={(e) => set(name, e.target.value)} />
            {hint && <p className="mt-1 text-[13px] text-text-muted">{hint}</p>}
            {errors[name] && <p className="mt-1 text-[13px] text-danger">{errors[name]}</p>}
        </div>
    );

    return (
        <form onSubmit={submit} noValidate>
            <section className="rounded-[12px] border border-border bg-white p-6 lg:p-8">
                <h2 className="text-lg font-semibold">Data Pelapor</h2>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {field('name', 'Nama Lengkap')}
                    {field('phone', 'Nomor HP', true, 'Format: 08xxxxxxxxxx')}
                    {field('email', 'Email', false)}
                    <div className="sm:col-span-2">{field('address', 'Alamat', false)}</div>
                </div>

                <label className="mt-6 flex items-start gap-3 rounded-[10px] bg-muted p-4">
                    <input
                        type="checkbox"
                        checked={data.is_anonymous}
                        onChange={(e) => set('is_anonymous', e.target.checked)}
                        className="mt-0.5 size-4 rounded border-border accent-primary"
                    />
                    <span className="text-sm leading-relaxed">
                        <span className="font-medium">Kirim sebagai anonim</span>
                        <span className="mt-0.5 block text-[13px] text-text-secondary">
                            Identitas Anda tetap tersimpan secara internal dan tidak ditampilkan pada halaman publik.
                        </span>
                    </span>
                </label>
            </section>

            <section className="mt-6 rounded-[12px] border border-border bg-white p-6 lg:p-8">
                <h2 className="text-lg font-semibold">Informasi Pengaduan</h2>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="category_id" className="mb-1.5 block text-sm font-medium">
                            Kategori <span aria-hidden className="text-danger">*</span>
                        </Label>
                        <Select value={data.category_id} onValueChange={(v) => set('category_id', v ?? '')}>
                            <SelectTrigger id="category_id" className="w-full">
                                <SelectValue placeholder="Pilih kategori">
                                    {categories.find((c) => String(c.id) === data.category_id)?.name}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((c) => (
                                    <SelectItem key={c.id} value={String(c.id)}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.category_id && <p className="mt-1 text-[13px] text-danger">{errors.category_id}</p>}
                    </div>
                    {field('location', 'Lokasi Kejadian', false, 'Contoh: Jl. Sebengkok RT 3, Kelurahan Kampung Enam')}
                    <div className="sm:col-span-2">{field('title', 'Judul Pengaduan', true, 'Ringkas masalah dalam satu kalimat.')}</div>
                    <div className="sm:col-span-2">
                        <Label htmlFor="description" className="mb-1.5 block text-sm font-medium">
                            Deskripsi <span aria-hidden className="text-danger">*</span>
                        </Label>
                        <Textarea
                            id="description"
                            rows={5}
                            value={data.description}
                            onChange={(e) => set('description', e.target.value)}
                            placeholder="Jelaskan permasalahan secara lengkap: apa yang terjadi, sejak kapan, dan siapa yang terdampak."
                        />
                        {errors.description && <p className="mt-1 text-[13px] text-danger">{errors.description}</p>}
                    </div>
                </div>
            </section>

            <section className="mt-6 rounded-[12px] border border-border bg-white p-6 lg:p-8">
                <h2 className="text-lg font-semibold">Bukti</h2>
                <p className="mt-1 text-sm text-text-secondary">Lampirkan foto atau dokumen pendukung jika ada.</p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <button
                        type="button"
                        onClick={() => setCameraOpen(true)}
                        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-border bg-background px-4 py-6 text-center transition-colors hover:border-primary"
                    >
                        <span className="text-2xl">📷</span>
                        <span className="text-sm font-medium">Ambil Foto</span>
                        <span className="text-[12px] text-text-muted">untuk semua pengguna</span>
                    </button>

                    <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-border bg-background px-4 py-6 text-center transition-colors hover:border-primary">
                        <span className="text-2xl">📁</span>
                        <span className="text-sm font-medium">Upload File</span>
                        <span className="text-[12px] text-text-muted">JPG, PNG, WEBP, atau PDF</span>
                        <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            multiple
                            className="sr-only"
                            onChange={(e) => {
                                const newFiles = Array.from(e.target.files ?? []);
                                setFiles((prev) => [...prev, ...newFiles].slice(0, 5));
                                e.target.value = '';
                            }}
                        />
                    </label>
                </div>

                {files.length > 0 && (
                    <div className="mt-4">
                        <p className="mb-2 text-sm font-medium">File terpilih ({files.length}/5):</p>
                        <ul className="flex flex-wrap gap-3">
                            {files.map((f, i) => (
                                <li key={i}>
                                    <FilePreview file={f} onRemove={() => setFiles(files.filter((_, j) => j !== i))} />
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {errors.evidence && <p className="mt-2 text-[13px] text-danger">{errors.evidence}</p>}
                {errors['evidence.0'] && <p className="mt-2 text-[13px] text-danger">{errors['evidence.0']}</p>}
            </section>

            <p className="mt-6 rounded-[10px] bg-info-bg p-4 text-[13px] leading-relaxed text-info">
                Data yang Anda kirim digunakan untuk memproses pengaduan dan tidak ditampilkan kepada publik.
            </p>

            <Button type="submit" disabled={processing} className="mt-6 h-11 w-full text-sm font-semibold lg:w-auto lg:px-8">
                {processing ? 'Mengirim…' : 'Kirim Pengaduan'}
            </Button>

            <CameraCapture open={cameraOpen} onOpenChange={setCameraOpen} onCapture={handleCapture} />
        </form>
    );
}