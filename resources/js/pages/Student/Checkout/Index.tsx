import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { EmptyState } from '@/components/ui/empty-state';
import { formatKyat } from '@/lib/format';
import { BadgeCheck, Building2, CheckCircle2, CreditCard, Landmark, ShieldCheck, ShoppingCart, Smartphone, Tag } from 'lucide-react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type CartCourse = { id: number; slug: string; title: string; price: number; oldPrice?: number | null };
type Props = { courses?: CartCourse[]; gateways?: Record<Method, boolean> };

type CouponResult = { valid: boolean; code?: string; discount_type?: 'percent' | 'fixed'; discount_value?: number };

type Method = 'kbzpay' | 'wavepay' | 'cbpay' | 'bank';
const METHODS: { key: Method; label: string; descKey: TranslationKey; icon: typeof Smartphone }[] = [
    { key: 'kbzpay', label: 'KBZPay', descKey: 'page.pay_with_kbzpay', icon: Smartphone },
    { key: 'wavepay', label: 'WavePay', descKey: 'page.pay_with_wavepay', icon: Smartphone },
    { key: 'cbpay', label: 'CB Pay', descKey: 'page.pay_with_cbpay', icon: CreditCard },
    { key: 'bank', label: 'Bank Transfer', descKey: 'page.pay_by_bank_transfer', icon: Landmark },
];

async function validateCouponCode(code: string): Promise<CouponResult> {
    const res = await fetch(`/student/coupons/validate?code=${encodeURIComponent(code)}`, { headers: { Accept: 'application/json' } });
    return (await res.json()) as CouponResult;
}

export default function Index({ courses = [], gateways }: Props) {
    const { t: tp } = useTranslation();
    // Only gateways the admin has enabled are shown (all enabled by default).
    const enabledMethods = METHODS.filter((m) => gateways?.[m.key] !== false);
    const [method, setMethod] = useState<Method>(enabledMethods[0]?.key ?? 'kbzpay');
    const [coupon, setCoupon] = useState('');
    const [applied, setApplied] = useState<CouponResult | null>(null);
    const [couponError, setCouponError] = useState('');
    const [checkingCoupon, setCheckingCoupon] = useState(false);
    const [phone, setPhone] = useState('');
    const [receiptNote, setReceiptNote] = useState('');
    const [done, setDone] = useState(false);
    const [paidTotal, setPaidTotal] = useState(0);
    const [paidMethod, setPaidMethod] = useState<Method>('kbzpay');
    const [processing, setProcessing] = useState(false);
    const [submitError, setSubmitError] = useState('');

    const subtotal = courses.reduce((s, c) => s + c.price, 0);
    const discount = applied?.valid
        ? applied.discount_type === 'fixed'
            ? Math.min(applied.discount_value ?? 0, subtotal)
            : Math.round(subtotal * ((applied.discount_value ?? 0) / 100))
        : 0;
    const total = subtotal - discount;

    // A coupon applied on the cart page arrives as ?coupon=CODE.
    useEffect(() => {
        const code = new URLSearchParams(window.location.search).get('coupon');
        if (!code) return;
        setCoupon(code);
        setCheckingCoupon(true);
        validateCouponCode(code)
            .then((data) => {
                if (data.valid) setApplied(data);
            })
            .catch(() => undefined)
            .finally(() => setCheckingCoupon(false));
    }, []);

    const applyCoupon = async () => {
        const code = coupon.trim();
        if (!code) return;
        setCheckingCoupon(true);
        setCouponError('');
        try {
            const data = await validateCouponCode(code);
            if (data.valid) {
                setApplied(data);
            } else {
                setApplied(null);
                setCouponError(tp('page.coupon_code_invalid'));
            }
        } catch {
            setApplied(null);
            setCouponError(tp('page.coupon_check_failed'));
        } finally {
            setCheckingCoupon(false);
        }
    };

    const pay = () => {
        if (method !== 'bank' && phone.trim().length < 7) return;
        if (processing || courses.length === 0) return;
        setProcessing(true);
        setSubmitError('');
        setPaidTotal(total);
        setPaidMethod(method);
        router.post(
            '/student/orders',
            {
                course_ids: courses.map((c) => c.id),
                coupon_code: applied?.valid ? applied.code : null,
                method,
                reference: method === 'bank' ? receiptNote.trim() || null : phone.trim(),
            },
            {
                onFinish: () => setProcessing(false),
                onSuccess: () => setDone(true),
                onError: (errors) => setSubmitError(Object.values(errors).flat().join(' ') || tp('page.order_submit_failed')),
            },
        );
    };

    if (done) {
        return (
            <LmsShell title={tp('page.payment')} nav="student">
                <Head title="Checkout" />
                <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
                    <CheckCircle2 className="mx-auto size-16 text-emerald-500" />
                    <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">{tp('page.payment_received')}</h1>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {paidMethod === 'bank' ? tp('page.bank_receipt_received_hint') : tp('page.payment_confirmed_start_hint')}
                    </p>
                    <p className="mt-4 text-sm font-bold text-slate-900 dark:text-white">
                        {tp('page.amount_paid_label', { amount: formatKyat(paidTotal), method: METHODS.find((m) => m.key === paidMethod)?.label ?? '' })}
                    </p>
                    <div className="mt-6 flex flex-col gap-2">
                        <Link
                            href="/student/my-courses"
                            className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.go_to_courses')}
                        </Link>
                        <Link
                            href="/student/orders"
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.view_purchase_history')}
                        </Link>
                    </div>
                </div>
            </LmsShell>
        );
    }

    if (courses.length === 0) {
        return (
            <LmsShell title={tp('page.pay')} nav="student">
                <Head title="Checkout" />
                <EmptyState
                    headingLevel={1}
                    className="mt-8"
                    icon={<ShoppingCart className="size-10" />}
                    title={tp('page.cart_empty')}
                    description={tp('page.checkout_empty_hint')}
                    action={
                        <Link
                            href="/courses"
                            className="inline-flex rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.search_courses')}
                        </Link>
                    }
                />
            </LmsShell>
        );
    }

    return (
        <LmsShell title={tp('page.pay')} nav="student">
            <Head title="Checkout" />
            <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">{tp('page.pay')}</h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.checkout_confirm_hint')}</p>
            </div>

            {submitError && (
                <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-900/20 dark:text-rose-200">
                    {submitError}
                </div>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <div className="space-y-6 lg:col-span-3">
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.courses_to_buy')}</h2>
                        <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                            {courses.map((c) => (
                                <li key={c.id} className="flex items-center justify-between gap-3 py-3">
                                    <div>
                                        <p className="font-bold text-slate-900 dark:text-white">{c.title}</p>
                                        {c.oldPrice && <p className="text-xs text-slate-500 dark:text-slate-400 line-through">{formatKyat(c.oldPrice)}</p>}
                                    </div>
                                    <span className="font-extrabold text-teal-700 dark:text-teal-300">{formatKyat(c.price)}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.payment_method_heading')}</h2>
                        {enabledMethods.length === 0 && (
                            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
                                {tp('page.all_payment_methods_disabled')}
                            </p>
                        )}
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            {enabledMethods.map((m) => (
                                <button
                                    aria-pressed={method === m.key}
                                    key={m.key}
                                    onClick={() => setMethod(m.key)}
                                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${method === m.key ? 'border-teal-500 bg-teal-50 ring-1 ring-teal-500 dark:bg-teal-900/20' : 'border-slate-200 hover:border-teal-300 dark:border-slate-700'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                                >
                                    <m.icon className={`mt-0.5 size-5 shrink-0 ${method === m.key ? 'text-teal-600' : 'text-slate-500 dark:text-slate-400'}`} />
                                    <span>
                                        <span className="block font-extrabold text-slate-900 dark:text-white">{m.label}</span>
                                        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{tp(m.descKey)}</span>
                                    </span>
                                    {method === m.key && <BadgeCheck className="ml-auto size-5 shrink-0 text-teal-600 dark:text-teal-300" />}
                                </button>
                            ))}
                        </div>

                        {method === 'bank' ? (
                            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                <p className="flex items-center gap-2 font-extrabold text-slate-900 dark:text-white">
                                    <Building2 className="size-4" /> {tp('page.bank_account_details')}
                                </p>
                                <p className="mt-2">KBZ Bank — 0045 1234 5678 9012 (Codexa MM)</p>
                                <p>CB Bank — 0012 3456 7890 1234 (Codexa MM)</p>
                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{tp('page.bank_transfer_receipt_hint')}</p>
                                <input
                                    aria-label={tp('page.receipt_reference_label')}
                                    value={receiptNote}
                                    onChange={(e) => setReceiptNote(e.target.value)}
                                    placeholder={tp('page.receipt_reference_label')}
                                    className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                />
                            </div>
                        ) : (
                            <div className="mt-5">
                                <label htmlFor="student-checkout-1" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                                    {tp('page.method_phone_number', { method: METHODS.find((m) => m.key === method)?.label ?? '' })}
                                </label>
                                <input
                                    id="student-checkout-1"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="09-xxxxxxxxx"
                                    inputMode="tel"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                />
                                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{tp('page.payment_link_sms_hint')}</p>
                            </div>
                        )}
                    </section>
                </div>

                <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-24 lg:col-span-2">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.overview')}</h2>
                    <div className="mt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-slate-500 dark:text-slate-400">{tp('page.courses_count_label', { count: courses.length })}</span>
                            <span className="font-bold text-slate-900 dark:text-white">{formatKyat(subtotal)}</span>
                        </div>
                        {applied?.valid && (
                            <div className="flex justify-between">
                                <span className="text-slate-500 dark:text-slate-400">
                                    {tp('page.coupon_label', { code: applied.code ?? '' })}{' '}
                                    {applied.discount_type === 'percent' ? `(${applied.discount_value}%)` : ''}
                                </span>
                                <span className="font-bold text-emerald-600">−{formatKyat(discount)}</span>
                            </div>
                        )}
                        <div className="flex justify-between border-t border-slate-200 pt-3 text-base dark:border-slate-700">
                            <span className="font-extrabold text-slate-900 dark:text-white">{tp('page.total_to_pay')}</span>
                            <span className="font-extrabold text-teal-700 dark:text-teal-300">{formatKyat(total)}</span>
                        </div>
                    </div>

                    <div className="mt-5">
                        <label htmlFor="student-checkout-2" className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                            <Tag className="size-4" /> {tp('page.coupon_code_label')}
                        </label>
                        <div className="flex gap-2">
                            <input
                                id="student-checkout-2"
                                value={coupon}
                                onChange={(e) => {
                                    setCoupon(e.target.value);
                                    setCouponError('');
                                }}
                                placeholder="CODEXA10"
                                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm uppercase outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                            />
                            <button
                                onClick={applyCoupon}
                                disabled={checkingCoupon}
                                className="shrink-0 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                            >
                                {tp('page.apply_label')}
                            </button>
                        </div>
                        {couponError && (
                            <p role="alert" className="mt-1.5 text-xs text-rose-600">
                                {couponError}
                            </p>
                        )}
                        {applied?.valid && (
                            <p className="mt-1.5 text-xs font-bold text-emerald-600">
                                {tp('page.coupon_applied_discount', {
                                    discount: applied.discount_type === 'percent' ? `${applied.discount_value}%` : formatKyat(applied.discount_value ?? 0),
                                })}
                            </p>
                        )}
                    </div>

                    <button
                        onClick={pay}
                        disabled={enabledMethods.length === 0 || (method !== 'bank' && phone.trim().length < 7) || processing}
                        className="mt-6 w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        {tp('page.pay_amount', { amount: formatKyat(total) })}
                    </button>
                    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500 dark:text-slate-400">
                        <ShieldCheck className="size-3.5" /> {tp('page.secure_payment_refund_note')}
                    </p>
                </div>
            </div>
        </LmsShell>
    );
}
