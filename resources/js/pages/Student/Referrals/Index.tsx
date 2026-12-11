import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { StatCard } from '@/components/lms/stat-card';
import { formatKyat } from '@/lib/format';
import { Copy, Gift, Send, Users } from 'lucide-react';
import { useTranslation, type TranslationKey } from '@/lib/i18n';

type Referral = { name: string; when: string; status: 'bought' | 'joined' | 'invited'; reward: number };
type Props = { referrals?: Referral[]; refCode?: string };

/* SAMPLE DATA — fallback only; no Referral model exists yet (from prototype). */
const SAMPLE_REFERRALS: Referral[] = [
    { name: 'Zaw Lin Htet', when: 'နိုဝင်ဘာ 20', status: 'bought', reward: 10000 },
    { name: 'Thiri Nanda', when: 'နိုဝင်ဘာ 12', status: 'bought', reward: 10000 },
    { name: 'Aung Min Khant', when: 'နိုဝင်ဘာ 05', status: 'joined', reward: 0 },
    { name: 'May Thandar', when: 'အောက်တိုဘာ 28', status: 'invited', reward: 0 },
];

function statusBadge(st: Referral['status'], tp: (key: TranslationKey) => string) {
    if (st === 'bought')
        return (
            <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                {tp('page.bought_reward_label')}
            </span>
        );
    if (st === 'joined')
        return (
            <span className="shrink-0 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                {tp('page.joined_label')}
            </span>
        );
    return (
        <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            {tp('page.invited_label')}
        </span>
    );
}

export default function Index({ referrals, refCode = 'KAUNGHTET10' }: Props) {
    const { t: tp } = useTranslation();
    const [list, setList] = useState<Referral[]>(referrals && referrals.length > 0 ? referrals : SAMPLE_REFERRALS);
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [copied, setCopied] = useState(false);
    const [claimed, setClaimed] = useState(0);

    const bought = list.filter((r) => r.status === 'bought').length;
    const earned = list.reduce((s, r) => s + r.reward, 0);
    const balance = earned - claimed;
    const link = `https://codexamm.com/?ref=${refCode}`;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(link);
        } catch {
            /* clipboard unavailable — still show feedback */
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };
    const sendInvite = () => {
        if (!/.+@.+\..+/.test(email.trim())) {
            setEmailError(tp('page.enter_valid_email'));
            return;
        }
        setEmailError('');
        setList((l) => [{ name: email.trim(), when: tp('page.today_label'), status: 'invited', reward: 0 }, ...l]);
        setEmail('');
    };

    return (
        <LmsShell title={tp('portal.invite_friends')} nav="student">
            <Head title="Referrals" />
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    <Users className="size-7 text-teal-600 dark:text-teal-300" /> {tp('portal.invite_friends')}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.referrals_intro')}</p>
            </div>

            <div className="mt-6 rounded-3xl bg-slate-950 p-6 text-white dark:bg-slate-800 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                    <Gift className="size-8 text-amber-400" />
                    <div>
                        <h2 className="text-xl font-extrabold">{tp('page.your_invite_link')}</h2>
                        <p className="text-sm text-slate-300">{tp('page.invite_link_hint')}</p>
                    </div>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                        aria-label={tp('page.referral_link_label')}
                        readOnly
                        value={link}
                        className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 font-mono text-sm text-white outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                    <button
                        onClick={copyLink}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        <Copy className="size-4" /> {copied ? tp('page.copied_check_label') : tp('page.copy_link_label')}
                    </button>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                    <input
                        aria-label={tp('page.friend_email_label')}
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailError('');
                        }}
                        placeholder={tp('page.friend_email_label')}
                        type="email"
                        className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                    <button
                        onClick={sendInvite}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        <Send className="size-4" /> {tp('page.send_invitation')}
                    </button>
                </div>
                {emailError && <p className="mt-2 text-sm text-rose-300">{emailError}</p>}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
                <StatCard label={tp('page.total_invited_label')} value={tp('page.people_count_label', { count: list.length })} tone="teal" />
                <StatCard label={tp('page.course_buyers_label')} value={tp('page.people_count_label', { count: bought })} tone="blue" />
                <StatCard label={tp('page.credit_earned_label')} value={formatKyat(earned)} tone="purple" />
                <StatCard label={tp('page.credit_balance_label')} value={formatKyat(balance)} tone="amber" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-3">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.invited_people_title')}</h2>
                    <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                        {list.map((r, i) => (
                            <li key={i} className="flex items-center gap-3 py-3">
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-teal-600 text-[11px] font-extrabold text-white">
                                    {r.name
                                        .split(' ')
                                        .map((w) => w[0])
                                        .slice(0, 2)
                                        .join('')
                                        .toUpperCase()}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{r.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{tp('page.invited_on_label', { date: r.when })}</p>
                                </div>
                                {statusBadge(r.status, tp)}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.redeem_credit_title')}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{tp('page.credit_use_hint', { balance: formatKyat(balance) })}</p>
                    <button
                        onClick={() => setClaimed(earned)}
                        disabled={balance <= 0}
                        className="mt-4 w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        {balance > 0 ? tp('page.use_credit_at_checkout', { amount: formatKyat(balance) }) : tp('page.no_credit_to_redeem')}
                    </button>
                    {claimed > 0 && <p className="mt-3 text-sm font-bold text-emerald-600">{tp('page.credit_added_msg', { amount: formatKyat(claimed) })}</p>}
                    <Link
                        href="/student/cart"
                        className="mt-3 block text-center text-sm font-bold text-teal-600 dark:text-teal-300 hover:text-teal-700 dark:hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        {tp('page.go_to_cart_arrow')}
                    </Link>
                </div>
            </div>
        </LmsShell>
    );
}
