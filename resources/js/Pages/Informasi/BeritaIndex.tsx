import { Head, Link, router } from '@inertiajs/react';
import { CalendarDays, Search } from 'lucide-react';
import { FormEvent, useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';

interface PostItem {
    id: number;
    title: string;
    slug: string;
    excerpt: string | null;
    cover_image: string | null;
    cover_credit: string | null;
    published_at: string | null;
}

interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
}

export default function BeritaIndex({ posts, query }: { posts: Paginator<PostItem>; query: string }) {
    const [q, setQ] = useState(query);

    const submitSearch = (e: FormEvent) => {
        e.preventDefault();
        router.visit('/informasi/berita', { data: { q: q.trim() }, preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title="Berita" />

            <div className="border-b border-border bg-white">
                <div className="mx-auto max-w-[1200px] px-6 py-10">
                    <h1 className="text-[28px] font-bold lg:text-[36px]">Berita</h1>
                    <p className="mt-2 text-text-secondary">Informasi dan pengumuman terbaru seputar Kecamatan Tarakan Tengah.</p>
                </div>
            </div>

            <div className="mx-auto max-w-[1200px] px-6 py-12">
                <form onSubmit={submitSearch} className="mb-8 flex items-center gap-3 rounded-lg border border-border bg-white px-4 py-3" role="search">
                    <Search className="size-4 text-text-muted" aria-hidden />
                    <input
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Cari berita..."
                        className="flex-1 bg-transparent text-sm focus:outline-none"
                        aria-label="Cari berita"
                    />
                    <button type="submit" className="rounded bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-dark">
                        Cari
                    </button>
                </form>

                {posts.data.length === 0 ? (
                    <p className="rounded-[12px] border border-dashed border-border bg-white p-12 text-center text-text-secondary">
                        Tidak ada berita yang ditemukan.
                    </p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {posts.data.map((post) => (
                            <Link
                                key={post.id}
                                href={`/informasi/berita/${post.slug}`}
                                className="group overflow-hidden rounded-[12px] border border-border bg-white transition-shadow hover:shadow-md"
                            >
                                <div className="aspect-[16/9] overflow-hidden bg-muted">
                                    {post.cover_image ? (
                                        <img
                                            src={`/storage/${post.cover_image}`}
                                            alt={post.title}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                        />
                                    ) : null}
                                </div>
                                <div className="p-5">
                                    <p className="flex items-center gap-1.5 text-[13px] text-text-muted">
                                        <CalendarDays className="size-3.5" aria-hidden />
                                        {post.published_at
                                            ? new Date(post.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                                            : '-'}
                                    </p>
                                    <h2 className="mt-2 line-clamp-2 font-semibold leading-snug group-hover:text-primary">{post.title}</h2>
                                    {post.excerpt ? <p className="mt-2 line-clamp-2 text-sm text-text-secondary">{post.excerpt}</p> : null}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {posts.last_page > 1 ? (
                    <nav className="mt-10 flex justify-center gap-2" aria-label="Paginasi berita">
                        {Array.from({ length: posts.last_page }, (_, i) => i + 1).map((page) => (
                            <Link
                                key={page}
                                href={`/informasi/berita?page=${page}${query ? `&q=${encodeURIComponent(query)}` : ''}`}
                                className={`flex size-10 items-center justify-center rounded-md border text-sm ${
                                    page === posts.current_page
                                        ? 'border-primary bg-primary font-medium text-white'
                                        : 'border-border bg-white text-text-secondary hover:bg-muted'
                                }`}
                            >
                                {page}
                            </Link>
                        ))}
                    </nav>
                ) : null}
            </div>
        </PublicLayout>
    );
}