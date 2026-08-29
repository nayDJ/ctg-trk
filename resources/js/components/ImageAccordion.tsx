import { MapPin } from 'lucide-react';

interface Village {
    name: string;
    leader_name: string | null;
    description: string | null;
    photo: string | null;
}

export default function ImageAccordion({ villages }: { villages: Village[] }) {
    return (
        <div className="group flex max-md:flex-col justify-center gap-2 w-full mx-auto">
            {villages.map((v) => (
                <article
                    key={v.name}
                    className="group/article relative w-full rounded-xl overflow-hidden md:not-[&:hover]:group-hover:w-[20%] md:[&:not(:focus-within):not(:hover)]:group-focus-within:w-[20%] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.15)] before:absolute before:inset-x-0 before:bottom-0 before:h-1/3 before:bg-linear-to-t before:from-black/50 before:transition-opacity md:before:opacity-0 md:hover:before:opacity-100 focus-within:before:opacity-100 after:opacity-0 md:not-[&:hover]:group-hover:after:opacity-100 md:[&:not(:focus-within):not(:hover)]:group-focus-within:after:opacity-100 after:absolute after:inset-0 after:bg-white/30 after:backdrop-blur-sm after:rounded-lg after:transition-all focus-within:ring-3 focus-within:ring-primary/50"
                >
                    <a className="absolute inset-0 z-10 p-4 flex flex-col justify-end text-white" href="#">
                        <h3 className="text-lg font-semibold whitespace-nowrap truncate opacity-0 group-hover/article:opacity-100 group-focus-within/article:opacity-100 translate-y-2 group-hover/article:translate-y-0 group-focus-within/article:translate-y-0 transition duration-200 ease-[cubic-bezier(.5,.85,.25,1.8)] group-hover/article:delay-300 group-focus-within/article:delay-300">
                            {v.name}
                        </h3>
                        {v.leader_name && (
                            <p className="text-sm text-white/80 whitespace-nowrap truncate opacity-0 group-hover/article:opacity-100 group-focus-within/article:opacity-100 translate-y-2 group-hover/article:translate-y-0 group-focus-within/article:translate-y-0 transition duration-200 ease-[cubic-bezier(.5,.85,.25,1.8)] group-hover/article:delay-400 group-focus-within/article:delay-400">
                                Kepala: {v.leader_name}
                            </p>
                        )}
                        {v.description && (
                            <div className="my-1 h-px bg-white/30 opacity-0 group-hover/article:opacity-100 group-focus-within/article:opacity-100 transition duration-200 delay-400" />
                        )}
                        {v.description && (
                            <p className="text-sm text-white/70 max-h-20 overflow-hidden opacity-0 group-hover/article:opacity-100 group-focus-within/article:opacity-100 translate-y-2 group-hover/article:translate-y-0 group-focus-within/article:translate-y-0 transition duration-200 ease-[cubic-bezier(.5,.85,.25,1.8)] group-hover/article:delay-500 group-focus-within/article:delay-500">
                                {v.description}
                            </p>
                        )}
                    </a>
                    {v.photo ? (
                        <img
                            src={v.photo}
                            alt={v.name}
                            className="object-cover h-72 md:h-[420px] w-full"
                        />
                    ) : (
                        <div className="flex h-72 md:h-[420px] w-full items-center justify-center bg-surface-container">
                            <MapPin className="size-10 text-primary/40" aria-hidden />
                        </div>
                    )}
                </article>
            ))}
        </div>
    );
}
