import { Head } from '@inertiajs/react';
import { CalendarDays, User } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

interface PostShow {
    title: string;
    excerpt: string | null;
    body: string;
    cover_image: string | null;
    cover_credit: string | null;
    published_at: string | null;
    author: { name: string } | null;
}

export default function BeritaShow({ post }: { post: PostShow }) {
    return (
        <PublicLayout>
            <Head title={post.title} />

            <article className="mx-auto max-w-[800px] px-6 py-12">
                <p className="flex flex-wrap items-center gap-4 text-[13px] text-text-muted">
                    <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {post.published_at
                            ? new Date(post.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
                            : '-'}
                    </span>
                    {post.author ? (
                        <span className="flex items-center gap-1.5">
                            <User className="size-3.5" aria-hidden /> {post.author.name}
                        </span>
                    ) : null}
                </p>
                <h1 className="mt-3 text-[28px] font-bold leading-tight lg:text-[36px]">{post.title}</h1>
                {post.excerpt ? <p className="mt-4 text-[16px] leading-relaxed text-text-secondary">{post.excerpt}</p> : null}

                {post.cover_image ? (
                    <figure className="mt-6">
                        <img src={`/storage/${post.cover_image}`} alt={post.title} className="w-full rounded-[12px] border border-border" />
                        {post.cover_credit ? (
                            <figcaption className="mt-2 text-[13px] text-text-muted">Kredit: {post.cover_credit}</figcaption>
                        ) : null}
                    </figure>
                ) : null}

                <div className="mt-6 space-y-4 whitespace-pre-line text-[16px] leading-relaxed text-on-surface">
                    {post.body}
                </div>
            </article>
        </PublicLayout>
    );
}