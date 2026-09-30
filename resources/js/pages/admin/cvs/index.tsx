import { DataTable, EmptyState, FilterTabs, Pagination, Panel, SearchBox, useFilters } from '@/components/admin/ui';
import { CV_TEMPLATES } from '@/components/cv/cv-template-preview';
import { UserAvatar } from '@/components/cvpass/user-avatar';
import { useLocale } from '@/hooks/use-locale';
import AdminLayout from '@/layouts/admin-layout';
import { formatDate } from '@/lib/format';
import { type Cv, type Paginated, type User } from '@/types';
import { Link, router } from '@inertiajs/react';
import { Eye, Trash2 } from 'lucide-react';

type Row = Cv & { user?: User };

interface Props {
    cvs: Paginated<Row>;
    templates: Record<string, number>;
    filters: { search: string; template: string };
}

export default function AdminCvs({ cvs, templates, filters }: Props) {
    const { t, locale } = useLocale();
    const apply = useFilters('admin.cvs.index', filters);
    const names = Object.fromEntries(CV_TEMPLATES.map((tpl) => [tpl.id, tpl.name]));
    const total = Object.values(templates).reduce((a, b) => a + Number(b), 0);

    return (
        <AdminLayout title="CVs" description="Every CV created on the platform.">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <FilterTabs
                    value={filters.template}
                    options={[{ value: '', label: 'All', count: total }, ...Object.entries(templates).map(([id, count]) => ({ value: id, label: names[id] ?? id, count: Number(count) }))]}
                    onChange={(template) => apply({ template })}
                />
                <SearchBox value={filters.search} onSearch={(search) => apply({ search })} placeholder="Title, candidate or owner…" />
            </div>

            <Panel>
                {cvs.data.length === 0 ? (
                    <EmptyState message="No CVs match these filters." />
                ) : (
                    <DataTable head={['CV', 'Owner', 'Template', 'Visibility', 'Updated', '']}>
                        {cvs.data.map((cv) => (
                            <tr key={cv.id} className="hover:bg-slate-50/70">
                                <td className="px-5 py-3.5">
                                    <p className="font-semibold text-slate-900">{cv.title}</p>
                                    <p className="text-xs text-slate-500">
                                        {cv.personal_info?.full_name || '—'}
                                        {cv.personal_info?.job_title ? ` · ${cv.personal_info.job_title}` : ''}
                                    </p>
                                </td>
                                <td className="px-5 py-3.5">
                                    {cv.user && (
                                        <Link href={route('admin.users.show', cv.user.id)} className="flex items-center gap-2">
                                            <UserAvatar user={cv.user} />
                                            <span className="truncate text-slate-700">{cv.user.name}</span>
                                        </Link>
                                    )}
                                </td>
                                <td className="px-5 py-3.5 text-slate-700">{t(names[cv.template] ?? cv.template)}</td>
                                <td className="px-5 py-3.5">
                                    <span className={`chip ${cv.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{t(cv.is_published ? 'Public' : 'Private')}</span>
                                </td>
                                <td className="px-5 py-3.5 whitespace-nowrap text-slate-500">{formatDate(cv.updated_at, locale)}</td>
                                <td className="px-5 py-3.5">
                                    <div className="flex justify-end gap-1.5">
                                        <a href={route('cv.preview', cv.id)} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                                            <Eye />
                                            {t('Preview')}
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() => confirm(t('Delete this CV permanently?')) && router.delete(route('admin.cvs.destroy', cv.id), { preserveScroll: true })}
                                            className="btn btn-ghost btn-sm text-rose-600 hover:bg-rose-50"
                                            aria-label={t('Delete')}
                                        >
                                            <Trash2 />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </DataTable>
                )}
                <Pagination data={cvs} />
            </Panel>
        </AdminLayout>
    );
}
