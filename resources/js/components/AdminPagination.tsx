import { Link } from '@inertiajs/react';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';

interface PageLink {
    url: string | null;
    label: string;
    active: boolean;
}

const MAX_VISIBLE = 5;

function getVisiblePages(links: PageLink[]): (PageLink | 'ellipsis-start' | 'ellipsis-end')[] {
    const pages = links.slice(1, -1);
    const total = pages.length;

    if (total <= MAX_VISIBLE) return pages;

    const currentIdx = pages.findIndex((p) => p.active);
    const result: (PageLink | 'ellipsis-start' | 'ellipsis-end')[] = [];

    if (currentIdx <= 2) {
        result.push(...pages.slice(0, MAX_VISIBLE - 1));
        result.push('ellipsis-end');
    } else if (currentIdx >= total - 3) {
        result.push('ellipsis-start');
        result.push(...pages.slice(total - (MAX_VISIBLE - 1)));
    } else {
        result.push(pages[0]);
        result.push('ellipsis-start');
        result.push(...pages.slice(currentIdx - 1, currentIdx + 2));
        result.push('ellipsis-end');
    }

    return result;
}

export default function AdminPagination({ links }: { links: PageLink[] }) {
    if (links.length <= 3) return null;

    const prev = links[0];
    const next = links[links.length - 1];
    const visible = getVisiblePages(links);

    return (
        <Pagination className="mt-4">
            <PaginationContent>
                <PaginationItem>
                    <PaginationPrevious
                        href={prev.url ?? '#'}
                        text="Sebelumnya"
                        aria-disabled={!prev.url}
                        className={!prev.url ? 'pointer-events-none opacity-50' : ''}
                    />
                </PaginationItem>

                {visible.map((item, i) =>
                    item === 'ellipsis-start' || item === 'ellipsis-end' ? (
                        <PaginationItem key={item}>
                            <PaginationEllipsis />
                        </PaginationItem>
                    ) : (
                        <PaginationItem key={item.label}>
                            <PaginationLink
                                href={item.url ?? '#'}
                                isActive={item.active}
                            >
                                {item.label}
                            </PaginationLink>
                        </PaginationItem>
                    ),
                )}

                <PaginationItem>
                    <PaginationNext
                        href={next.url ?? '#'}
                        text="Berikutnya"
                        aria-disabled={!next.url}
                        className={!next.url ? 'pointer-events-none opacity-50' : ''}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
