import { Head } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { GalleryCarousel } from '@/components/GalleryCarousel';

interface GalleryItem {
    id: number;
    caption: string | null;
    image: string;
    credit: string | null;
}

export default function GaleriIndex({ galleries }: { galleries: GalleryItem[] }) {
    return (
        <PublicLayout>
            <Head title="Galeri" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Galeri</h1>
                    <p className="mt-2 text-text-secondary">Dokumentasi foto kegiatan Kecamatan Tarakan Tengah.</p>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                <GalleryCarousel items={galleries} autoPlay interval={5000} />
            </div>
        </PublicLayout>
    );
}