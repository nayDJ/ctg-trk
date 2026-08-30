import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface Props {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
}

export default function AdminSearch({ value, onChange, placeholder, className }: Props) {
    return (
        <div className={`relative ${className ?? ''}`}>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted" aria-hidden />
            <Input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder ?? 'Cari…'}
                className="h-10 w-full max-w-64 pl-9"
            />
        </div>
    );
}