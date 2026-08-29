import * as React from 'react';
import {
    motion,
    useInView,
    useMotionValue,
    useTransform,
    useSpring,
} from 'framer-motion';
import { cn } from '@/lib/utils';

interface MasonryGridProps<T> {
    items: T[];
    renderItem: (item: T, index: number) => React.ReactNode;
    className?: string;
    gap?: string;
    staggerDelay?: number;
}

const GridItem = ({ children }: { children: React.ReactNode }) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
    const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });
    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg']);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg']);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;
        const { left, top, width, height } = ref.current.getBoundingClientRect();
        const mouseX = e.clientX - left;
        const mouseY = e.clientY - top;
        x.set(mouseX / width - 0.5);
        y.set(mouseY / height - 0.5);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
            className="relative"
        >
            <motion.div
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                whileTap={{ scale: 0.95 }}
                className="w-full h-full"
            >
                {children}
            </motion.div>
        </motion.div>
    );
};

const MasonryGrid = <T,>({
    items,
    renderItem,
    className,
    gap = '1rem',
    staggerDelay = 0.05,
}: MasonryGridProps<T>) => {
    const containerRef = React.useRef(null);
    const isInView = useInView(containerRef, { once: true, amount: 0.2 });

    return (
        <motion.div
            ref={containerRef}
            className={cn('w-full', className)}
            style={{ columnGap: gap }}
            initial={false}
            animate={isInView ? 'visible' : 'hidden'}
            variants={{
                hidden: {},
                visible: { transition: { staggerChildren: staggerDelay } },
            }}
            role="list"
        >
            {items.map((item, index) => (
                <motion.div
                    key={index}
                    className="mb-4 break-inside-avoid"
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={isInView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 30, scale: 0.95 }}
                    transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const, delay: index * staggerDelay }}
                    role="listitem"
                >
                    <GridItem>{renderItem(item, index)}</GridItem>
                </motion.div>
            ))}
        </motion.div>
    );
};

export default MasonryGrid;
