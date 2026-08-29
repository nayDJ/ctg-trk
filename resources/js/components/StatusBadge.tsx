import { cn } from '@/lib/utils';

const tones = {
    neutral: 'bg-[#EEF0EF] text-[#48504F]',
    info: 'bg-[#EAF3FA] text-[#2E6F9E]',
    warning: 'bg-[#FFF4D8] text-[#A66A00]',
    success: 'bg-[#EAF6EE] text-[#287A4B]',
    danger: 'bg-[#FBECEC] text-[#B43B3B]',
} as const;

// DS 31: status selalu warna + teks + bentuk badge (pill), bukan warna saja.
export default function StatusBadge({ tone, children, className }: { tone: string; children: React.ReactNode; className?: string }) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium whitespace-nowrap',
                tones[tone as keyof typeof tones] ?? tones.neutral,
                className,
            )}
        >
            {children}
        </span>
    );
}