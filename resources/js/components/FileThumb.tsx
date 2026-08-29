import { FileUp } from 'lucide-react';

interface FileItem {
    url: string;
    name: string;
    is_image: boolean;
}

export default function FileThumb({ file }: { file: FileItem }) {
    if (!file.is_image) {
        return (
            <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm text-primary hover:bg-muted"
            >
                <FileUp className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{file.name}</span>
            </a>
        );
    }
    return (
        <a href={file.url} target="_blank" rel="noreferrer" title={file.name} className="group relative block">
            <img src={file.url} alt={file.name} className="h-24 w-40 rounded-md border border-border object-cover transition group-hover:opacity-80" />
            <span className="absolute inset-0 flex items-end rounded-md bg-black/45 p-1.5 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
                Perbesar
            </span>
        </a>
    );
}