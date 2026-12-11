import { useState, type FormEvent } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { ProgressBar } from '@/components/lms/progress-bar';
import { formatKyat, formatNumber } from '@/lib/format';
import {
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnGhostCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
    Pager,
    type Paged,
} from '@/pages/Admin/Academy/_shared';
import { type SampleCoupon } from '@/pages/Admin/Academy/_sample';
import { useTranslation } from '@/lib/i18n';

type CouponRow = SampleCoupon & { id: number; discount_type: 'percent' | 'fixed'; expires_at: string | null };

export default function Index({ coupons, stats }: { coupons: Paged<CouponRow>; stats?: { active: number; totalUsed: number } }) {
    const { t: tp } = useTranslation();
    const [notice, setNotice] = useState('');
    const form = useForm({ code: '', discount_value: 10, usage_limit: '100', expires_at: '' });
    const [editing, setEditing] = useState<CouponRow | null>(null);
    const editForm = useForm({
        code: '',
        discount_type: 'percent' as 'percent' | 'fixed',
        discount_value: 10,
        usage_limit: '',
        expires_at: '',
        is_active: true,
    });

    const activeCount = stats?.active ?? 0;
    const totalUsed = stats?.totalUsed ?? 0;

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const codeText = form.data.code.trim().toUpperCase();
        if (!codeText) return;
        form.transform((data) => ({
            code: data.code,
            discount_value: data.discount_value,
            usage_limit: data.usage_limit === '' ? null : Number(data.usage_limit),
            expires_at: data.expires_at === '' ? null : data.expires_at,
        }));
        form.post('/admin/academy/coupons', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setNotice(tp('page.coupon_created_notice', { code: codeText }));
            },
        });
    };

    const startEdit = (c: CouponRow) => {
        setEditing(c);
        editForm.setData({
            code: c.code,
            discount_type: c.discount_type,
            discount_value: c.pct,
            usage_limit: c.limit ? String(c.limit) : '',
            expires_at: c.expires_at ?? '',
            is_active: c.active,
        });
        editForm.clearErrors();
        setNotice('');
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) return;
        editForm.transform((data) => ({
            ...data,
            usage_limit: data.usage_limit === '' ? null : Number(data.usage_limit),
            expires_at: data.expires_at === '' ? null : data.expires_at,
        }));
        editForm.put(`/admin/academy/coupons/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setNotice(tp('page.coupon_updated_notice', { code: editing.code }));
                setEditing(null);
            },
        });
    };

    const toggle = (c: CouponRow) => {
        router.post(
            `/admin/academy/coupons/${c.id}/toggle`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setNotice(`Coupon ${c.code} ${c.active ? tp('page.coupon_disabled_notice') : tp('page.coupon_reenabled_notice')}`),
            },
        );
    };
    const remove = (c: CouponRow) => {
        router.delete(`/admin/academy/coupons/${c.id}`, {
            preserveScroll: true,
            onSuccess: () => setNotice(tp('page.coupon_deleted_notice', { code: c.code })),
        });
    };

    return (
        <LmsShell title={tp('page.manage_coupons_heading')} nav="admin">
            <Head title={tp('page.manage_coupons_heading')} />
            <PageIntro eyebrow="ADMIN" title={tp('page.manage_coupons_heading')} description={tp('page.admin_coupons_intro')} />

            {notice && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {notice}
                </div>
            )}

            <LmsCard className="mt-6 p-5 sm:p-6">
                <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                    <Plus className="size-5" /> {tp('page.create_new_coupon')}
                </h2>
                <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-4">
                    <div>
                        <label htmlFor="admin-academy-coupons-1" className={labelCls}>
                            Coupon Code
                        </label>
                        <input
                            id="admin-academy-coupons-1"
                            className={`${inputCls} font-mono uppercase`}
                            value={form.data.code}
                            onChange={(e) => form.setData('code', e.target.value)}
                            placeholder="CODEXA10"
                            required
                        />
                        {form.errors.code && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.code}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-coupons-2" className={labelCls}>
                            {tp('page.discount_percent')}
                        </label>
                        <input
                            id="admin-academy-coupons-2"
                            className={inputCls}
                            type="number"
                            min={1}
                            max={100}
                            value={form.data.discount_value}
                            onChange={(e) => form.setData('discount_value', Number(e.target.value))}
                        />
                        {form.errors.discount_value && (
                            <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                {form.errors.discount_value}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="admin-academy-coupons-3" className={labelCls}>
                            {tp('page.max_uses')}
                        </label>
                        <input
                            id="admin-academy-coupons-3"
                            className={inputCls}
                            type="number"
                            min={1}
                            value={form.data.usage_limit}
                            onChange={(e) => form.setData('usage_limit', e.target.value)}
                            placeholder={tp('page.unlimited')}
                        />
                    </div>
                    <div>
                        <label htmlFor="admin-academy-coupons-4" className={labelCls}>
                            {tp('page.expiry_date')}
                        </label>
                        <input
                            id="admin-academy-coupons-4"
                            className={inputCls}
                            type="date"
                            value={form.data.expires_at}
                            onChange={(e) => form.setData('expires_at', e.target.value)}
                        />
                        <p className={`mt-1 text-xs ${mutedCls}`}>{tp('page.no_expiry_if_not_selected')}</p>
                    </div>
                    <div className="sm:col-span-4">
                        <button type="submit" className={btnAccentCls} disabled={form.processing}>
                            {tp('page.create_coupon')}
                        </button>
                    </div>
                </form>
            </LmsCard>

            {editing && (
                <LmsCard className="mt-6 p-5 sm:p-6">
                    <h2 className={`flex items-center gap-2 text-[1.05rem] font-extrabold ${inkCls}`}>
                        <Pencil className="size-5" /> {tp('page.edit_coupon', { code: editing.code })}
                    </h2>
                    <form onSubmit={submitEdit} className="mt-4 grid gap-3 sm:grid-cols-4">
                        <div>
                            <label htmlFor="admin-academy-coupons-5" className={labelCls}>
                                Coupon Code
                            </label>
                            <input
                                id="admin-academy-coupons-5"
                                className={`${inputCls} font-mono uppercase`}
                                value={editForm.data.code}
                                onChange={(e) => editForm.setData('code', e.target.value)}
                                required
                            />
                            {editForm.errors.code && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                    {editForm.errors.code}
                                </p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="admin-academy-coupons-6" className={labelCls}>
                                {tp('page.discount_type')}
                            </label>
                            <select
                                id="admin-academy-coupons-6"
                                className={inputCls}
                                value={editForm.data.discount_type}
                                onChange={(e) => editForm.setData('discount_type', e.target.value as 'percent' | 'fixed')}
                            >
                                <option value="percent">{tp('page.percent_option')}</option>
                                <option value="fixed">{tp('page.fixed_amount_kyat')}</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="admin-academy-coupons-7" className={labelCls}>
                                {editForm.data.discount_type === 'percent' ? tp('page.discount_percent') : tp('page.discount_kyat')}
                            </label>
                            <input
                                id="admin-academy-coupons-7"
                                className={inputCls}
                                type="number"
                                min={0.01}
                                max={editForm.data.discount_type === 'percent' ? 100 : undefined}
                                step="any"
                                value={editForm.data.discount_value}
                                onChange={(e) => editForm.setData('discount_value', Number(e.target.value))}
                            />
                            {editForm.errors.discount_value && (
                                <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">
                                    {editForm.errors.discount_value}
                                </p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="admin-academy-coupons-8" className={labelCls}>
                                {tp('page.max_uses')}
                            </label>
                            <input
                                id="admin-academy-coupons-8"
                                className={inputCls}
                                type="number"
                                min={1}
                                value={editForm.data.usage_limit}
                                onChange={(e) => editForm.setData('usage_limit', e.target.value)}
                                placeholder={tp('page.unlimited')}
                            />
                        </div>
                        <div>
                            <label htmlFor="admin-academy-coupons-9" className={labelCls}>
                                {tp('page.expiry_date')}
                            </label>
                            <input
                                id="admin-academy-coupons-9"
                                className={inputCls}
                                type="date"
                                value={editForm.data.expires_at}
                                onChange={(e) => editForm.setData('expires_at', e.target.value)}
                            />
                        </div>
                        <div className="flex items-end pb-2">
                            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                                <input
                                    type="checkbox"
                                    checked={editForm.data.is_active}
                                    onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                    className="size-5 accent-teal-700"
                                />
                                {tp('page.enabled_for_use')}
                            </label>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:col-span-4">
                            <button type="submit" className={btnAccentCls} disabled={editForm.processing}>
                                {tp('page.save_changes')}
                            </button>
                            <button type="button" className={btnGhostCls} onClick={() => setEditing(null)}>
                                {tp('common.cancel')}
                            </button>
                        </div>
                    </form>
                </LmsCard>
            )}

            <p className={`mt-6 text-sm font-semibold ${mutedCls}`}>
                {tp('page.active_coupons_usage', { active: activeCount, used: formatNumber(totalUsed) })}
            </p>

            {coupons.data.length === 0 ? (
                <div className="mt-4">
                    <EmptyBox title={tp('page.no_coupons_left')} description={tp('page.create_coupon_hint')} />
                </div>
            ) : (
                <div className="mt-4 space-y-3.5">
                    {coupons.data.map((c) => {
                        const pctUsed = c.limit ? Math.min(100, Math.round((c.used / c.limit) * 100)) : 0;
                        const exhausted = c.limit > 0 && c.used >= c.limit;
                        return (
                            <LmsCard key={c.code} className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${c.active ? '' : 'opacity-60'}`}>
                                <span className="grid size-11 flex-none place-items-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
                                    <Ticket className="size-5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className={`font-mono text-[.98rem] font-extrabold ${inkCls}`}>{c.code}</p>
                                        <span className="rounded-full bg-amber-500 px-2.5 py-1 text-[.7rem] font-extrabold text-amber-950">
                                            {c.discount_type === 'fixed' ? `-${formatKyat(c.pct)}` : `-${c.pct}%`}
                                        </span>
                                        {c.active && !exhausted ? (
                                            <Pill tone="teal">ACTIVE</Pill>
                                        ) : (
                                            <Pill tone="slate">{exhausted ? tp('page.usage_exhausted') : tp('page.closed')}</Pill>
                                        )}
                                    </div>
                                    <p className={`mt-1 text-[.8rem] ${mutedCls}`}>
                                        {tp('page.coupon_expiry_usage', {
                                            expiry: c.expiry,
                                            used: formatNumber(c.used),
                                            limit: c.limit === 0 ? tp('page.unlimited') : tp('page.times_count', { count: formatNumber(c.limit) }),
                                        })}
                                    </p>
                                    {c.limit > 0 && (
                                        <div className="mt-2 max-w-[260px]">
                                            <ProgressBar value={pctUsed} tone="amber" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-none flex-wrap gap-2">
                                    <button type="button" className={btnGhostCls} onClick={() => startEdit(c)}>
                                        <Pencil className="size-4" /> {tp('page.edit')}
                                    </button>
                                    <button type="button" className={btnGhostCls} onClick={() => toggle(c)}>
                                        {c.active ? tp('page.disable_action') : tp('page.reopen_action')}
                                    </button>
                                    <button type="button" className={btnGhostCls} onClick={() => remove(c)}>
                                        <Trash2 className="size-4" /> {tp('page.delete')}
                                    </button>
                                </div>
                            </LmsCard>
                        );
                    })}
                </div>
            )}
            <Pager page={coupons} />
        </LmsShell>
    );
}
