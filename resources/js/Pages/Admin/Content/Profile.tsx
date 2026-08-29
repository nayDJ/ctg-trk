import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { ImagePlus, Save, Trash2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';
import { toast } from '@/components/ToastProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ProfileForm {
    profile: Record<string, string>;
    contact: Record<string, string>;
    preview: Record<string, string | null>;
}

const profileFields: { key: string; label: string; rows: number }[] = [
    { key: 'tentang', label: 'Tentang Kecamatan', rows: 6 },
    { key: 'sejarah', label: 'Sejarah', rows: 5 },
    { key: 'visi', label: 'Visi', rows: 2 },
    { key: 'misi', label: 'Misi (satu baris per misi)', rows: 4 },
    { key: 'kelurahan', label: 'Daftar Kelurahan (satu per baris)', rows: 6 },
    { key: 'sambutan_camat', label: 'Sambutan Camat', rows: 4 },
    { key: 'tupoksi', label: 'Tugas Pokok dan Fungsi', rows: 8 },
    { key: 'maklumat', label: 'Maklumat Pelayanan', rows: 3 },
    { key: 'nama_camat', label: 'Nama Camat', rows: 1 },
];

const imageFields: { key: string; label: string }[] = [
    { key: 'tentang_img', label: 'Gambar Tentang' },
    { key: 'struktur_organisasi_img', label: 'Gambar Struktur Organisasi' },
];

const contactFields: { key: string; label: string; rows: number }[] = [
    { key: 'alamat', label: 'Alamat Kantor', rows: 2 },
    { key: 'telepon', label: 'Telepon', rows: 1 },
    { key: 'email', label: 'Email', rows: 1 },
    { key: 'jam_layanan', label: 'Jam Pelayanan', rows: 2 },
    { key: 'maps_embed_url', label: 'URL Embed Peta (Google Maps embed)', rows: 1 },
];

const statsFields: { key: string; label: string; placeholder: string }[] = [
    { key: 'jumlah_warga', label: 'Jumlah Warga', placeholder: 'Contoh: 45.230' },
    { key: 'jumlah_rt', label: 'Jumlah RT', placeholder: 'Contoh: 120' },
    { key: 'jumlah_kk', label: 'Jumlah Kepala Keluarga', placeholder: 'Contoh: 12.450' },
];

export default function Profile({ profile, contact, preview, can_edit }: ProfileForm & { can_edit: boolean }) {
    const [form, setForm] = useState({ profile, contact });
    const [images, setImages] = useState<Record<string, File | null>>({ tentang_img: null, struktur_organisasi_img: null });
    const [removed, setRemoved] = useState<Record<string, boolean>>({ tentang_img: false, struktur_organisasi_img: false });
    const [processing, setProcessing] = useState(false);

    const save = () => {
        setProcessing(true);
        const data = new FormData();
        Object.entries({ ...form.profile, ...form.contact }).forEach(([k, v]) => {
            data.append(k, imageFields.some((f) => f.key === k) && removed[k] ? '' : (v ?? ''));
        });
        if (images.tentang_img) data.append('tentang_img_file', images.tentang_img);
        if (images.struktur_organisasi_img) data.append('struktur_organisasi_img_file', images.struktur_organisasi_img);
        router.post('/admin/profil-pengaturan', data, {
            onSuccess: () => {
                toast.add({ type: 'success', description: 'Profil dan pengaturan disimpan.' });
                setImages({ tentang_img: null, struktur_organisasi_img: null });
                setRemoved({ tentang_img: false, struktur_organisasi_img: false });
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="Profil & Pengaturan" />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">Profil & Pengaturan</h1>
                <div className="flex items-center gap-3">
                    {!can_edit && (
                        <span className="rounded-full bg-[#EEF0EF] px-3 py-1 text-[13px] font-medium text-text-muted">
                            Hanya Super Admin yang dapat mengubah
                        </span>
                    )}
                    {can_edit && (
                        <Button onClick={save} disabled={processing} className="h-10 text-sm">
                            <Save className="mr-1.5 size-4" aria-hidden /> {processing ? 'Menyimpan…' : 'Simpan'}
                        </Button>
                    )}
                </div>
            </div>

            <Tabs defaultValue="profile" className="mt-6">
                <TabsList className="group-data-horizontal/tabs:h-10 gap-1 rounded-xl border border-border bg-surface-container-low p-1">
                    <TabsTrigger value="profile" className="h-full px-6 data-active:bg-white data-active:text-primary data-active:shadow-sm dark:data-active:bg-white dark:data-active:text-primary">Konten Profil</TabsTrigger>
                    <TabsTrigger value="contact" className="h-full px-6 data-active:bg-white data-active:text-primary data-active:shadow-sm dark:data-active:bg-white dark:data-active:text-primary">Kontak</TabsTrigger>
                    <TabsTrigger value="stats" className="h-full px-6 data-active:bg-white data-active:text-primary data-active:shadow-sm dark:data-active:bg-white dark:data-active:text-primary">Statistik</TabsTrigger>
                </TabsList>
                <TabsContent value="profile" className="mt-4 space-y-4">
                    {profileFields.map((field) => (
                        <div key={field.key}>
                            <Label htmlFor={`pf-${field.key}`} className="mb-1.5 block text-sm font-medium">
                                {field.label}
                            </Label>
                            <Textarea
                                id={`pf-${field.key}`}
                                rows={field.rows}
                                value={form.profile[field.key] ?? ''}
                                disabled={!can_edit}
                                onChange={(e) => setForm({ ...form, profile: { ...form.profile, [field.key]: e.target.value } })}
                            />
                        </div>
                    ))}

                    {imageFields.map((field) => {
                        const current = removed[field.key] ? null : (preview[field.key] ?? null);
                        return (
                            <div key={field.key} className="rounded-[12px] border border-border bg-white p-4">
                                <Label htmlFor={`pf-${field.key}`} className="mb-1.5 block text-sm font-medium">
                                    {field.label} (maks. 5MB, jpg/png/webp)
                                </Label>
                                <div className="flex items-center gap-4">
                                    {current ? (
                                        <img src={current} alt="" className="h-20 w-32 rounded-[8px] border border-border object-cover" />
                                    ) : (
                                        <div className="flex h-20 w-32 items-center justify-center rounded-[8px] border border-dashed border-border bg-surface-container-lowest text-text-muted">
                                            <ImagePlus className="size-6" aria-hidden />
                                        </div>
                                    )}
                                    <div className="flex flex-col gap-2">
                                        <Input
                                            id={`pf-${field.key}`}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            disabled={!can_edit}
                                            onChange={(e) => {
                                                setImages({ ...images, [field.key]: e.target.files?.[0] ?? null });
                                                setRemoved({ ...removed, [field.key]: false });
                                            }}
                                        />
                                        {images[field.key] && <p className="text-[13px] text-text-secondary">{images[field.key]?.name}</p>}
                                        {can_edit && current && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setRemoved({ ...removed, [field.key]: true });
                                                    setImages({ ...images, [field.key]: null });
                                                }}
                                                className="flex items-center gap-1 text-[13px] text-danger hover:underline"
                                            >
                                                <Trash2 className="size-3.5" aria-hidden /> Hapus gambar
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </TabsContent>
                <TabsContent value="contact" className="mt-4 space-y-4">
                    {contactFields.map((field) => (
                        <div key={field.key}>
                            <Label htmlFor={`cf-${field.key}`} className="mb-1.5 block text-sm font-medium">
                                {field.label}
                            </Label>
                            <Textarea
                                id={`cf-${field.key}`}
                                rows={field.rows}
                                value={form.contact[field.key] ?? ''}
                                disabled={!can_edit}
                                onChange={(e) => setForm({ ...form, contact: { ...form.contact, [field.key]: e.target.value } })}
                            />
                        </div>
                    ))}
                </TabsContent>
                <TabsContent value="stats" className="mt-4 space-y-4">
                    {statsFields.map((field) => (
                        <div key={field.key}>
                            <Label htmlFor={`sf-${field.key}`} className="mb-1.5 block text-sm font-medium">
                                {field.label}
                            </Label>
                            <Input
                                id={`sf-${field.key}`}
                                type="text"
                                placeholder={field.placeholder}
                                value={form.profile[field.key] ?? ''}
                                disabled={!can_edit}
                                onChange={(e) => setForm({ ...form, profile: { ...form.profile, [field.key]: e.target.value } })}
                            />
                        </div>
                    ))}
                </TabsContent>
            </Tabs>
        </AdminLayout>
    );
}