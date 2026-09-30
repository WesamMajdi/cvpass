import { CvTemplatePreview } from '@/components/cv/cv-template-preview';
import { cn } from '@/lib/utils';
import { type ComponentProps, useEffect, useRef, useState } from 'react';

const PAGE_WIDTH = 794; // A4 at 96dpi

/**
 * Renders a real CV template at A4 size and scales it down to fit its container,
 * so marketing thumbnails always match what the builder produces.
 */
export function TemplateThumb({
    data,
    className,
    ratio = 1.3,
}: {
    data: ComponentProps<typeof CvTemplatePreview>['data'];
    className?: string;
    ratio?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(0.35);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const update = () => setScale(el.clientWidth / PAGE_WIDTH);
        update();
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} className={cn('relative w-full overflow-hidden bg-white', className)} style={{ aspectRatio: `1 / ${ratio}` }} aria-hidden>
            <div inert className="pointer-events-none absolute top-0 left-0 origin-top-left select-none" style={{ width: PAGE_WIDTH, transform: `scale(${scale})` }} dir="ltr">
                <CvTemplatePreview data={data} />
            </div>
        </div>
    );
}
