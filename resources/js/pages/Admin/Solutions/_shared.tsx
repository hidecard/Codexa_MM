import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
    EmptyBox,
    LmsCard,
    PageIntro,
    Pill,
    btnAccentCls,
    btnDangerCls,
    btnGhostCls,
    inkCls,
    inputCls,
    labelCls,
    mutedCls,
} from '@/pages/Admin/Academy/_shared';

export { btnAccentCls, btnDangerCls, btnGhostCls, inkCls, inputCls, labelCls, mutedCls, EmptyBox, LmsCard };

/* ------------------------------------------------------------------ types */

export type Paginated<T> = {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type UserRef = { id: number; name: string; email: string };

export type ClientRef = {
    id: number;
    company_name: string;
    user_id?: number;
    user?: UserRef | null;
};

export type ProjectRef = { id: number; title: string; client_id?: number; client?: { id: number; company_name: string } | null };

export type LineItem = {
    id?: number;
    description: string;
    quantity: number;
    unit_price: number;
    total: number;
    position?: number;
};

export type FlashProps = { flash?: { success?: string | null; error?: string | null } };

/* ---------------------------------------------------------------- helpers */

/** "in_progress" -> "In Progress" */
export function statusLabel(status: string | null | undefined): string {
    if (!status) return '—';
    return status
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

type Tone = 'teal' | 'amber' | 'rose' | 'violet' | 'blue' | 'slate' | 'green';

const STATUS_TONES: Record<string, Tone> = {
    active: 'green',
    inactive: 'slate',
    new: 'blue',
    contacted: 'violet',
    qualified: 'teal',
    proposal: 'amber',
    negotiation: 'amber',
    won: 'green',
    lost: 'rose',
    inquiry: 'blue',
    reviewing: 'violet',
    quoted: 'amber',
    approved: 'green',
    planning: 'violet',
    in_progress: 'teal',
    testing: 'amber',
    client_review: 'amber',
    completed: 'green',
    cancelled: 'rose',
    on_hold: 'slate',
    draft: 'slate',
    sent: 'blue',
    partial: 'amber',
    paid: 'green',
    overdue: 'rose',
    rejected: 'rose',
    expired: 'slate',
    pending: 'amber',
    todo: 'slate',
    review: 'violet',
    open: 'blue',
    waiting_client: 'amber',
    resolved: 'green',
    closed: 'slate',
    failed: 'rose',
    refunded: 'violet',
};

export function StatusPill({ status }: { status: string | null | undefined }) {
    if (!status) return <span className={mutedCls}>—</span>;
    return <Pill tone={STATUS_TONES[status] ?? 'slate'}>{statusLabel(status)}</Pill>;
}

/** Decimal columns arrive as strings from Laravel; normalise for display. */
export function money(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—';
    const n = Number(value);
    if (Number.isNaN(n)) return String(value);
    return `${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })} ကျပ်`;
}

export function num(value: string | number | null | undefined): number {
    const n = Number(value ?? 0);
    return Number.isNaN(n) ? 0 : n;
}

/** Date casts arrive as ISO datetimes; <input type="date"> wants YYYY-MM-DD. */
export function dateInputValue(value: string | null | undefined): string {
    return value ? value.slice(0, 10) : '';
}

export { formatDate };

export function slugify(text: string): string {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/* ------------------------------------------------------------- page shell */

export function PageShell({
    title,
    eyebrow = 'SOLUTIONS',
    description,
    actions,
    children,
}: {
    title: string;
    eyebrow?: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}) {
    const { flash } = usePage<FlashProps>().props;
    return (
        <LmsShell title={title} nav="admin">
            <Head title={title} />
            <PageIntro eyebrow={eyebrow} title={title} description={description} actions={actions} />
            {flash?.success && (
                <div
                    role="status"
                    className="mt-6 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200"
                >
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div
                    role="alert"
                    className="mt-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200"
                >
                    {flash.error}
                </div>
            )}
            {children}
        </LmsShell>
    );
}

export function CreateLink({ href, label }: { href: string; label: string }) {
    return (
        <Link href={href} className={btnAccentCls}>
            <Plus aria-hidden="true" className="size-4" /> {label}
        </Link>
    );
}

export function BackLink({ href, label }: { href: string; label: string }) {
    return (
        <Link href={href} className={btnGhostCls}>
            ← {label}
        </Link>
    );
}

/* ------------------------------------------------------------------ forms */

export function Field({ label, error, hint, className, children }: { label: string; error?: string; hint?: string; className?: string; children: ReactNode }) {
    const generatedId = useId();
    // Only labelable children get the generated id; static content
    // (e.g. a read-only total in a <p>) keeps a plain text label.
    const labelable = isValidElement(children) && (typeof children.type !== 'string' || ['input', 'select', 'textarea'].includes(children.type));
    const childProps = labelable ? (children as ReactElement<Record<string, unknown>>).props : {};
    const controlId = labelable ? ((childProps.id as string | undefined) ?? generatedId) : undefined;
    const describedBy = error ? `${generatedId}-error` : hint ? `${generatedId}-hint` : undefined;
    const control = labelable
        ? cloneElement(children as ReactElement<Record<string, unknown>>, {
              id: controlId,
              ...(describedBy && !childProps['aria-describedby'] ? { 'aria-describedby': describedBy } : {}),
              ...(error && childProps['aria-invalid'] === undefined ? { 'aria-invalid': true } : {}),
          })
        : children;
    return (
        <div className={className}>
            {labelable ? (
                <label htmlFor={controlId} className={labelCls}>
                    {label}
                </label>
            ) : (
                <span className={labelCls}>{label}</span>
            )}
            {control}
            {hint && !error && (
                <p id={`${generatedId}-hint`} className={cn('mt-1 text-xs', mutedCls)}>
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${generatedId}-error`} role="alert" className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export function Select({
    value,
    onChange,
    options,
    placeholder,
    className,
    id,
    'aria-label': ariaLabel,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
}: {
    value: string | number;
    onChange: (value: string) => void;
    options: { value: string | number; label: string }[];
    placeholder?: string;
    className?: string;
    id?: string;
    'aria-label'?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
}) {
    return (
        <select
            id={id}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(inputCls, className)}
        >
            {placeholder !== undefined && <option value="">{placeholder}</option>}
            {options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

export function FormCard({ children }: { children: ReactNode }) {
    return <LmsCard className="mt-6 max-w-3xl p-5 sm:p-6">{children}</LmsCard>;
}

export function FormActions({ processing, submitLabel, cancelHref }: { processing: boolean; submitLabel: string; cancelHref: string }) {
    return (
        <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="submit" className={btnAccentCls} disabled={processing}>
                {processing ? 'Saving…' : submitLabel}
            </button>
            <Link href={cancelHref} className={btnGhostCls}>
                Cancel
            </Link>
        </div>
    );
}

export function DeleteButton({ href, label = 'Delete', confirmText }: { href: string; label?: string; confirmText: string }) {
    return (
        <button
            type="button"
            className={btnDangerCls}
            onClick={() => {
                if (window.confirm(confirmText)) router.delete(href);
            }}
        >
            <Trash2 aria-hidden="true" className="size-4" /> {label}
        </button>
    );
}

/* ----------------------------------------------------------------- tables */

export const thCls = 'px-4 py-3 text-left text-[.72rem] font-extrabold uppercase tracking-wide text-slate-500 dark:text-[#97a6c6]';
export const tdCls = 'px-4 py-3.5 align-middle text-sm';

export function TableCard({ headers, caption, children }: { headers: string[]; caption: string; children: ReactNode }) {
    return (
        <LmsCard className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
                <caption className="sr-only">{caption}</caption>
                <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1e2c52]">
                        {headers.map((h) => (
                            <th scope="col" key={h} className={thCls}>
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">{children}</tbody>
            </table>
        </LmsCard>
    );
}

export function RowLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link
            href={href}
            className={cn(
                'rounded font-bold hover:text-teal-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:hover:text-teal-300',
                inkCls,
            )}
        >
            {children}
        </Link>
    );
}

export function Pagination<T>({ page }: { page: Paginated<T> }) {
    if (page.last_page <= 1) return null;
    return (
        <nav aria-label="Pagination" className="mt-5 flex items-center justify-between">
            <p className={cn('text-sm font-semibold', mutedCls)}>
                Page {page.current_page} / {page.last_page} · {page.total} total
            </p>
            <div className="flex gap-2">
                {page.prev_page_url && (
                    <Link href={page.prev_page_url} rel="prev" className={btnGhostCls}>
                        ← Previous
                    </Link>
                )}
                {page.next_page_url && (
                    <Link href={page.next_page_url} rel="next" className={btnGhostCls}>
                        Next →
                    </Link>
                )}
            </div>
        </nav>
    );
}

/** Search box + filter selects row used by the index pages. */
export function FilterBar({
    search,
    onSearchChange,
    onSubmit,
    children,
}: {
    search?: string;
    onSearchChange?: (value: string) => void;
    onSubmit: () => void;
    children?: ReactNode;
}) {
    return (
        <form
            className="mt-6 flex flex-wrap items-center gap-3"
            onSubmit={(e) => {
                e.preventDefault();
                onSubmit();
            }}
        >
            {children}
            {search !== undefined && onSearchChange && (
                <div className="relative w-full sm:ml-auto sm:w-72">
                    <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
                    <input
                        type="search"
                        aria-label="Search"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search…"
                        className={cn(inputCls, 'pl-9')}
                    />
                </div>
            )}
            <button type="submit" className={btnGhostCls}>
                Filter
            </button>
        </form>
    );
}

/* ----------------------------------------------------------------- detail */

export function SectionCard({ title, actions, children, className }: { title: string; actions?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <LmsCard className={cn('mt-6 p-5 sm:p-6', className)}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className={cn('text-base font-extrabold', inkCls)}>{title}</h2>
                {actions}
            </div>
            {children}
        </LmsCard>
    );
}

export function DetailList({ items }: { items: [string, ReactNode][] }) {
    return (
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {items.map(([label, value]) => (
                <div key={label}>
                    <dt className={cn('text-[.72rem] font-extrabold uppercase tracking-wide', mutedCls)}>{label}</dt>
                    <dd className={cn('mt-1 text-sm font-semibold', inkCls)}>{value ?? '—'}</dd>
                </div>
            ))}
        </dl>
    );
}

/* ------------------------------------------------------------- line items */

export function itemsSubtotal(items: LineItem[]): number {
    return items.reduce((sum, i) => sum + num(i.quantity) * num(i.unit_price), 0);
}

export function withItemTotals(items: LineItem[]): LineItem[] {
    return items.map((item, index) => ({
        ...item,
        quantity: num(item.quantity),
        unit_price: num(item.unit_price),
        total: num(item.quantity) * num(item.unit_price),
        position: index,
    }));
}

export function LineItemsTable({ items }: { items: LineItem[] }) {
    if (items.length === 0) return <p className={cn('text-sm', mutedCls)}>No line items.</p>;
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse">
                <caption className="sr-only">Line items</caption>
                <thead>
                    <tr className="border-b border-slate-200 dark:border-[#1e2c52]">
                        <th scope="col" className={thCls}>
                            Description
                        </th>
                        <th scope="col" className={cn(thCls, 'text-right')}>
                            Qty
                        </th>
                        <th scope="col" className={cn(thCls, 'text-right')}>
                            Unit price
                        </th>
                        <th scope="col" className={cn(thCls, 'text-right')}>
                            Total
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1e2c52]/60">
                    {items.map((item, i) => (
                        <tr key={item.id ?? i}>
                            <td className={cn(tdCls, inkCls)}>{item.description}</td>
                            <td className={cn(tdCls, 'text-right', mutedCls)}>{item.quantity}</td>
                            <td className={cn(tdCls, 'text-right', mutedCls)}>{money(item.unit_price)}</td>
                            <td className={cn(tdCls, 'text-right font-bold', inkCls)}>{money(item.total)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function LineItemsEditor({
    items,
    onChange,
    errors,
}: {
    items: LineItem[];
    onChange: (items: LineItem[]) => void;
    errors: Record<string, string | undefined>;
}) {
    const update = (index: number, patch: Partial<LineItem>) => onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

    return (
        <div>
            <div className="space-y-3">
                {items.map((item, i) => (
                    <div
                        key={item.id ?? i}
                        className="grid gap-3 rounded-xl border border-slate-200 p-3 dark:border-[#1e2c52] sm:grid-cols-[1fr_90px_140px_120px_auto] sm:items-start"
                    >
                        <Field label={i === 0 ? 'Description' : ''} error={errors[`items.${i}.description`]}>
                            <input
                                aria-label={`Description for item ${i + 1}`}
                                value={item.description}
                                onChange={(e) => update(i, { description: e.target.value })}
                                placeholder="e.g. Website design"
                                className={inputCls}
                            />
                        </Field>
                        <Field label={i === 0 ? 'Qty' : ''} error={errors[`items.${i}.quantity`]}>
                            <input
                                aria-label={`Quantity for item ${i + 1}`}
                                type="number"
                                min={1}
                                step={1}
                                value={item.quantity}
                                onChange={(e) => update(i, { quantity: Number(e.target.value) })}
                                className={inputCls}
                            />
                        </Field>
                        <Field label={i === 0 ? 'Unit price' : ''} error={errors[`items.${i}.unit_price`]}>
                            <input
                                aria-label={`Unit price for item ${i + 1}`}
                                type="number"
                                min={0}
                                step="0.01"
                                value={item.unit_price}
                                onChange={(e) => update(i, { unit_price: Number(e.target.value) })}
                                className={inputCls}
                            />
                        </Field>
                        <Field label={i === 0 ? 'Line total' : ''}>
                            <p className={cn('flex h-10 items-center text-sm font-bold', inkCls)}>{money(num(item.quantity) * num(item.unit_price))}</p>
                        </Field>
                        <div className={i === 0 ? 'pt-7' : ''}>
                            <button
                                type="button"
                                className={btnDangerCls}
                                disabled={items.length <= 1}
                                onClick={() => onChange(items.filter((_, j) => j !== i))}
                                aria-label={`Remove item ${i + 1}`}
                            >
                                <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {errors.items && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-700 dark:text-rose-400">
                    {errors.items}
                </p>
            )}
            <button
                type="button"
                className={cn(btnGhostCls, 'mt-3')}
                onClick={() => onChange([...items, { description: '', quantity: 1, unit_price: 0, total: 0 }])}
            >
                <Plus aria-hidden="true" className="size-4" /> Add item
            </button>
        </div>
    );
}

export function TotalsSummary({ subtotal, tax, total }: { subtotal: number; tax: number; total: number }) {
    return (
        <dl className="ml-auto w-full max-w-xs space-y-1.5 text-sm">
            <div className="flex justify-between">
                <dt className={mutedCls}>Subtotal</dt>
                <dd className={cn('font-semibold', inkCls)}>{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
                <dt className={mutedCls}>Tax</dt>
                <dd className={cn('font-semibold', inkCls)}>{money(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5 dark:border-[#1e2c52]">
                <dt className={cn('font-extrabold', inkCls)}>Total</dt>
                <dd className={cn('font-extrabold', inkCls)}>{money(total)}</dd>
            </div>
        </dl>
    );
}
