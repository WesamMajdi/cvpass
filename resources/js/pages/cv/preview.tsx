import { CvTemplatePreview } from '@/components/cv/cv-template-preview';
import { useLocale } from '@/hooks/use-locale';
import UserLayout from '@/layouts/user-layout';
import { cn } from '@/lib/utils';
import { type AtsReport, type Cv } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Check, CheckCircle2, Download, FileText, Languages, Link2, LoaderCircle, Lock, Minus, Plus, ShieldCheck, Share2 } from 'lucide-react';
import { toJpeg, toPng } from 'html-to-image';
import { useRef, useState } from 'react';

interface PreviewProps {
    cv: Cv;
    isOwner: boolean;
    report: AtsReport | null;
}

type PaperSize = 'A4' | 'Letter';

const ZOOM_STEPS = [0.75, 0.9, 1, 1.1, 1.25];

type ExportFormat = 'pdf' | 'png' | 'jpg';

// 300 DPI relative to the browser's 96 DPI CSS pixel (A4 ≈ 2480 px wide).
const EXPORT_PIXEL_RATIO = 300 / 96;

function fileNameFor(title: string, ext: string) {
    const base = title.trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_') || 'CV';
    return `${base}.${ext}`;
}

export default function CvPreview({ cv, isOwner, report }: PreviewProps) {
    const { t } = useLocale();
    const [paper, setPaper] = useState<PaperSize>('A4');
    const [zoomIndex, setZoomIndex] = useState(2);
    const [docDir, setDocDir] = useState<'ltr' | 'rtl'>(cv.font_family === 'cairo' ? 'rtl' : 'ltr');
    const [format, setFormat] = useState<ExportFormat>('pdf');
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState<string | null>(null);
    const documentRef = useRef<HTMLDivElement>(null);
    const [copied, setCopied] = useState(false);

    const zoom = ZOOM_STEPS[zoomIndex];
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

    const exportImage = async (kind: 'png' | 'jpg') => {
        const node = documentRef.current;
        if (!node || exporting) return;

        setExporting(true);
        setExportError(null);

        // Capture the document at its real paper size: no on-screen zoom, shadow or width clamp.
        const previousStyle = node.style.cssText;
        node.style.transform = 'none';
        node.style.maxWidth = 'none';
        node.style.boxShadow = 'none';

        try {
            await document.fonts.ready;
            const options = {
                pixelRatio: EXPORT_PIXEL_RATIO,
                backgroundColor: '#ffffff',
                cacheBust: true,
                width: node.offsetWidth,
                height: node.scrollHeight,
            };
            const render = (extra: object = {}) =>
                kind === 'png' ? toPng(node, { ...options, ...extra }) : toJpeg(node, { ...options, ...extra, quality: 0.95 });

            let dataUrl: string;
            try {
                dataUrl = await render();
            } catch {
                // Some browsers block reading cross-origin font CSS; retry with system-rendered fonts.
                dataUrl = await render({ skipFonts: true });
            }

            const link = document.createElement('a');
            link.download = fileNameFor(cv.title, kind);
            link.href = dataUrl;
            link.click();
        } catch {
            setExportError(t('Image export failed. Please try again or use PDF.'));
        } finally {
            node.style.cssText = previousStyle;
            setExporting(false);
        }
    };

    const handleDownload = () => {
        if (format === 'pdf') {
            window.print();
        } else {
            void exportImage(format);
        }
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            setCopied(false);
        }
    };

    const preflight = report?.passed.slice(0, 4) ?? [];

    const content = (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-8 print:m-0 print:max-w-none print:p-0">
            {/* Toolbar */}
            <section className="flex flex-col gap-4 rounded-lg bg-white p-5 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] lg:flex-row lg:items-center lg:justify-between print:hidden">
                <div className="flex flex-wrap items-center gap-3">
                    {isOwner ? (
                        <Link href={route('cv.edit', cv.id)} className="flex items-center gap-1 text-sm font-semibold text-cv-on-surface hover:text-cv-primary">
                            <ArrowLeft className="size-4 rtl:-scale-x-100" /> {t("Edit Form")}
                        </Link>
                    ) : (
                        <Link href={route('home')} className="flex items-center gap-1 text-sm font-semibold text-cv-on-surface hover:text-cv-primary">
                            <ArrowLeft className="size-4 rtl:-scale-x-100" /> CVPass
                        </Link>
                    )}
                    <span className="text-cv-outline-variant">/</span>
                    <span className="flex max-w-[280px] items-center gap-1.5 truncate font-display text-xl font-semibold text-cv-on-surface">
                        <span className="size-2 shrink-0 rounded-full bg-cv-tertiary-fixed" />
                        {cv.title}
                    </span>
                    <div className="flex items-center gap-1 rounded-lg bg-cv-surface-low p-1 text-xs font-medium">
                        {(['A4', 'Letter'] as PaperSize[]).map((size) => (
                            <button
                                key={size}
                                type="button"
                                onClick={() => setPaper(size)}
                                className={cn('rounded-md px-3 py-1', paper === size ? 'bg-white text-cv-primary shadow-sm' : 'text-cv-on-surface-variant')}
                            >
                                {size === 'A4' ? 'A4 (ISO 216)' : t('US Letter')}
                            </button>
                        ))}
                        <span className="px-2 text-cv-on-surface-variant">{t('Margin: Standard (24mm)')}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {report && (
                        <span className="flex items-center gap-2 rounded-lg bg-cv-primary-container py-1 ps-3 pe-1 text-sm font-semibold text-white">
                            <ShieldCheck className="size-4" />
                            {t("ATS Score:")}
                            <span className="rounded-md bg-white px-2 py-0.5 font-display text-lg font-bold text-cv-primary">{report.score}/100</span>
                        </span>
                    )}
                    {cv.is_published && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-cv-on-surface hover:bg-cv-surface-low"
                        >
                            {copied ? <Check className="size-4 text-cv-tertiary" /> : <Link2 className="size-4" />}
                            {copied ? t('Copied!') : t('Share Link')}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex items-center gap-1.5 rounded-lg bg-cv-primary-container px-4 py-2 text-sm font-semibold text-white hover:bg-cv-primary"
                    >
                        <FileText className="size-4" /> {t("Download PDF")}
                    </button>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_390px] print:block">
                {/* Document */}
                <section className="flex min-w-0 flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-cv-on-surface-variant print:hidden">
                        <span className="flex items-center gap-1">
                            <Lock className="size-3.5" /> {t("Single-Column Standard Layout • Parse Engine: Ready")}
                        </span>
                        <span className="flex items-center gap-3">
                            {t("Page 1 of 1")}
                            <span className="flex items-center gap-1 rounded-md bg-white px-1 py-0.5">
                                <button
                                    type="button"
                                    aria-label={t("Zoom out")}
                                    onClick={() => setZoomIndex((i) => Math.max(0, i - 1))}
                                    className="rounded p-0.5 hover:bg-cv-surface-low"
                                >
                                    <Minus className="size-3" />
                                </button>
                                <span className="w-10 text-center font-mono">{Math.round(zoom * 100)}%</span>
                                <button
                                    type="button"
                                    aria-label={t("Zoom in")}
                                    onClick={() => setZoomIndex((i) => Math.min(ZOOM_STEPS.length - 1, i + 1))}
                                    className="rounded p-0.5 hover:bg-cv-surface-low"
                                >
                                    <Plus className="size-3" />
                                </button>
                            </span>
                        </span>
                    </div>
                    <div className="overflow-auto rounded-lg bg-cv-surface-low p-2 sm:p-4 print:overflow-visible print:bg-transparent print:p-0">
                        <div
                            ref={documentRef}
                            dir={docDir}
                            className="mx-auto origin-top bg-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] print:!transform-none print:shadow-none"
                            style={{ width: paper === 'A4' ? '210mm' : '216mm', maxWidth: '100%', transform: `scale(${zoom})` }}
                        >
                            <CvTemplatePreview data={cv} isPrint={true} />
                        </div>
                    </div>
                    <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-cv-on-surface-variant print:hidden">
                        <CheckCircle2 className="size-3.5 text-cv-tertiary" />
                        {t("ATS Document Certified: Zero unreadable tables, vector text layers preserved, and 100% OCR parseable.")}
                    </p>
                </section>

                {/* Sidebar */}
                <aside className="flex flex-col gap-4 print:hidden">
                    <div className="rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                        <div className="flex items-center justify-between pb-2">
                            <span className="flex items-center gap-1.5 text-sm font-semibold text-cv-on-surface">
                                <Languages className="size-4 text-cv-primary" /> {t("Document Language")}
                            </span>
                            <span className="text-xs text-cv-on-surface-variant">{t("Bilingual Support")}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-1 rounded-lg bg-cv-surface-container p-1 text-sm">
                            <button
                                type="button"
                                onClick={() => setDocDir('ltr')}
                                className={cn('rounded-md py-1.5 font-semibold', docDir === 'ltr' ? 'bg-white text-cv-primary shadow-sm' : 'text-cv-on-surface-variant')}
                            >
                                {t('English (US)')} {docDir === 'ltr' && '✓'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setDocDir('rtl')}
                                className={cn('rounded-md py-1.5 font-arabic', docDir === 'rtl' ? 'bg-white font-semibold text-cv-primary shadow-sm' : 'text-cv-on-surface-variant')}
                            >
                                النسخة العربية {docDir === 'rtl' && '✓'}
                            </button>
                        </div>
                    </div>

                    {report && (
                        <div className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center gap-1.5 font-display text-xl font-semibold text-cv-on-surface">
                                    <ShieldCheck className="size-5" /> {t("ATS Pre-Flight Audit")}
                                </span>
                                <span
                                    className={cn(
                                        'rounded-xl px-2 py-0.5 text-xs font-semibold',
                                        report.fixes.length === 0 ? 'bg-cv-tertiary-fixed text-cv-tertiary-dark' : 'bg-[#FEF3C7] text-[#92400E]',
                                    )}
                                >
                                    {report.fixes.length === 0 ? t('100% Passed') : t('{n} to fix', { n: report.fixes.length })}
                                </span>
                            </div>
                            <ul className="flex flex-col gap-2">
                                {preflight.map((item) => (
                                    <li key={item} className="flex items-start gap-2 text-sm text-cv-on-surface">
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-cv-tertiary" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                            <Link
                                href={route('cv.ats', cv.id)}
                                className="flex items-center justify-center gap-1.5 rounded-lg bg-cv-surface-container py-2 text-sm font-semibold text-cv-primary hover:bg-cv-surface-high"
                            >
                                <ShieldCheck className="size-4" /> {t("Inspect Full ATS Report")}
                            </Link>
                        </div>
                    )}

                    <div className="flex flex-col gap-3 rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                        <span className="font-display text-xl font-semibold text-cv-on-surface">{t("Export Configurations")}</span>
                        <label className={cn('flex cursor-pointer items-start gap-3 rounded-lg p-3', format === 'pdf' ? 'bg-cv-surface-high' : 'bg-cv-surface-low')}>
                            <input type="radio" name="format" checked={format === 'pdf'} onChange={() => setFormat('pdf')} className="mt-1 accent-cv-primary" />
                            <span className="flex-1">
                                <span className="block text-sm font-medium text-cv-on-surface">{t("Searchable Vector PDF")}</span>
                                <span className="block text-sm text-cv-on-surface-variant">{t("Clean text layers preserved for algorithmic scoring.")}</span>
                            </span>
                            <span className="text-xs font-semibold text-cv-primary">{t("Recommended")}</span>
                        </label>
                        {cv.is_basic ? (
                            <p className="flex items-center gap-2 rounded-lg bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E]">
                                <Lock className="size-3.5 shrink-0" />
                                {t('Image export (PNG / JPG) is available on the higher plans. Your Basic plan includes PDF.')}
                            </p>
                        ) : (
                        <>
                        <label className={cn('flex cursor-pointer items-start gap-3 rounded-lg p-3', format === 'png' ? 'bg-cv-surface-high' : 'bg-cv-surface-low')}>
                            <input type="radio" name="format" checked={format === 'png'} onChange={() => setFormat('png')} className="mt-1 accent-cv-primary" />
                            <span className="flex-1">
                                <span className="block text-sm font-medium text-cv-on-surface">{t('High-Resolution Image (PNG)')}</span>
                                <span className="block text-sm text-cv-on-surface-variant">{t('300 DPI lossless graphic for web portfolios.')}</span>
                            </span>
                            <span className="text-xs text-cv-on-surface-variant">PNG</span>
                        </label>
                        <label className={cn('flex cursor-pointer items-start gap-3 rounded-lg p-3', format === 'jpg' ? 'bg-cv-surface-high' : 'bg-cv-surface-low')}>
                            <input type="radio" name="format" checked={format === 'jpg'} onChange={() => setFormat('jpg')} className="mt-1 accent-cv-primary" />
                            <span className="flex-1">
                                <span className="block text-sm font-medium text-cv-on-surface">{t('Compressed Image (JPG)')}</span>
                                <span className="block text-sm text-cv-on-surface-variant">{t('Smaller file, ideal for email and messaging apps.')}</span>
                            </span>
                            <span className="text-xs text-cv-on-surface-variant">JPG</span>
                        </label>
                        </>
                        )}
                        <div className="flex items-center justify-between text-sm text-cv-on-surface-variant">
                            {t("Target Color Space")}
                            <span className="rounded bg-cv-surface-low px-2 py-0.5 font-mono text-xs">{t("sRGB / Gray-Safe")}</span>
                        </div>
                        <button
                            type="button"
                            onClick={handleDownload}
                            disabled={exporting}
                            className="flex items-center justify-center gap-1.5 rounded-lg bg-cv-primary-container py-2.5 text-sm font-semibold text-white hover:bg-cv-primary disabled:opacity-70"
                        >
                            {exporting ? <LoaderCircle className="size-4 animate-spin" /> : <Download className="size-4" />}
                            {exporting
                                ? t('Generating image…')
                                : format === 'pdf'
                                  ? t('Download ATS-Compliant PDF')
                                  : format === 'png'
                                    ? t('Export High-Res Image (PNG)')
                                    : t('Export Image (JPG)')}
                        </button>
                        {exportError && <p className="text-center text-xs text-cv-error">{exportError}</p>}
                        {format !== 'pdf' && (
                            <p className="text-center text-xs text-cv-on-surface-variant">
                                {t('Tip: send the PDF to ATS job portals; images are for portfolios and messaging.')}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col gap-2 rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-cv-on-surface">
                            <Share2 className="size-4 text-cv-primary" /> {t("Share Direct with Recruiters")}
                        </span>
                        {cv.is_published ? (
                            <>
                                <p className="text-sm text-cv-on-surface-variant">{t("Anyone with this link can view this verified ATS document.")}</p>
                                <div className="flex gap-2">
                                    <input
                                        readOnly
                                        value={shareUrl}
                                        className="min-w-0 flex-1 rounded-md bg-cv-surface-low px-3 py-2 font-mono text-xs text-cv-on-surface"
                                        onFocus={(e) => e.target.select()}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleCopy}
                                        className="rounded-md bg-cv-secondary-container px-3 text-sm font-semibold text-cv-on-surface hover:opacity-90"
                                    >
                                        {copied ? t('Copied') : t('Copy')}
                                    </button>
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-cv-on-surface-variant">
                                {t('This CV is private.')} {isOwner ? t('Turn on “Publish” in the builder to get a shareable link.') : ''}
                            </p>
                        )}
                    </div>
                </aside>
            </div>

            <style>{`
                @media print {
                    body { background: white !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    header, footer { display: none !important; }
                    @page { size: ${paper === 'A4' ? 'A4' : 'letter'}; margin: 0.8cm; }
                }
            `}</style>
        </div>
    );

    return (
        <>
            <Head title={t('{title} - Preview & Export', { title: cv.title })} />
            {isOwner ? <UserLayout title="Preview & Export" bleed>{content}</UserLayout> : <div className="min-h-screen bg-cv-surface font-sans">{content}</div>}
        </>
    );
}
