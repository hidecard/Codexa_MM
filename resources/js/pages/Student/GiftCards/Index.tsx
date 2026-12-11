import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { LmsShell } from '@/components/shared/lms-shell';
import { formatKyat } from '@/lib/format';
import { Gift, Send, Ticket } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

type GiftEntry = { who: string; amount: number; when: string; status: string };
type Props = { balance?: number; sent?: GiftEntry[]; received?: GiftEntry[] };

/* SAMPLE DATA — fallback only; no GiftCard model exists yet (from prototype). */
const SAMPLE_SENT: GiftEntry[] = [{ who: 'thiri@example.com', amount: 25000, when: 'နိုဝင်ဘာ 10', status: 'အသုံးပြုပြီး' }];
const SAMPLE_RECEIVED: GiftEntry[] = [{ who: 'Zaw Lin Htet', amount: 20000, when: 'နိုဝင်ဘာ 2', status: 'လက်ကျန် ထဲ ထည့်ပြီး' }];
const AMOUNTS = [10000, 25000, 50000, 100000];

export default function Index({ balance = 20000, sent, received }: Props) {
    const { t: tp } = useTranslation();
    const [credit, setCredit] = useState(balance);
    const [sentList, setSentList] = useState<GiftEntry[]>(sent && sent.length > 0 ? sent : SAMPLE_SENT);
    const [receivedList] = useState<GiftEntry[]>(received && received.length > 0 ? received : SAMPLE_RECEIVED);
    const [code, setCode] = useState('');
    const [codeMsg, setCodeMsg] = useState('');
    const [toEmail, setToEmail] = useState('');
    const [amount, setAmount] = useState(25000);
    const [message, setMessage] = useState('');
    const [sendMsg, setSendMsg] = useState('');
    const [sendError, setSendError] = useState('');

    const redeem = () => {
        if (!code.trim()) return;
        if (code.trim().toUpperCase() === 'GIFT-2026') {
            setCredit((c) => c + 25000);
            setCodeMsg(tp('page.gift_card_redeemed_msg'));
        } else {
            setCodeMsg(tp('page.invalid_code_sample_hint'));
        }
        setCode('');
    };

    const sendGift = () => {
        setSendMsg('');
        setSendError('');
        if (!/.+@.+\..+/.test(toEmail.trim())) {
            setSendError(tp('page.enter_valid_email'));
            return;
        }
        setSentList((l) => [{ who: toEmail.trim(), amount, when: tp('page.today_label'), status: tp('page.sent_label') }, ...l]);
        setSendMsg(tp('page.gift_card_sent_msg', { email: toEmail.trim(), amount: formatKyat(amount) }));
        setToEmail('');
        setMessage('');
    };

    return (
        <LmsShell title={tp('page.gift_cards_title')} nav="student">
            <Head title="Gift Cards" />
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                    <Gift className="size-7 text-teal-600 dark:text-teal-300" /> {tp('page.gift_cards_title')}
                </h1>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{tp('page.gift_cards_intro')}</p>
            </div>

            <div className="mt-6 rounded-3xl bg-slate-950 p-6 text-white dark:bg-slate-800 sm:p-8">
                <p className="text-sm font-bold uppercase tracking-wider text-teal-300">{tp('page.gift_balance_label')}</p>
                <p className="mt-2 text-4xl font-extrabold">{formatKyat(credit)}</p>
                <p className="mt-1 text-sm text-slate-300">{tp('page.gift_balance_hint')}</p>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <input
                        aria-label={tp('page.enter_gift_card_code')}
                        value={code}
                        onChange={(e) => {
                            setCode(e.target.value);
                            setCodeMsg('');
                        }}
                        placeholder={tp('page.enter_gift_card_code')}
                        className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    />
                    <button
                        onClick={redeem}
                        disabled={!code.trim()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                    >
                        <Ticket className="size-4" /> {tp('page.redeem_card')}
                    </button>
                </div>
                {codeMsg && <p className="mt-2 text-sm font-semibold text-teal-300">{codeMsg}</p>}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                        <Send className="size-5 text-teal-600 dark:text-teal-300" /> {tp('page.send_gift_card')}
                    </h2>
                    <div className="mt-4 space-y-3">
                        <input
                            aria-label={tp('page.recipient_email')}
                            value={toEmail}
                            onChange={(e) => {
                                setToEmail(e.target.value);
                                setSendError('');
                            }}
                            placeholder={tp('page.recipient_email')}
                            type="email"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                        <div className="flex flex-wrap gap-2">
                            {AMOUNTS.map((a) => (
                                <button
                                    aria-pressed={amount === a}
                                    key={a}
                                    onClick={() => setAmount(a)}
                                    className={`rounded-full px-4 py-2 text-sm font-bold ${amount === a ? 'bg-teal-600 text-white' : 'border border-slate-200 text-slate-600 hover:border-teal-300 dark:border-slate-700 dark:text-slate-300'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
                                >
                                    {formatKyat(a)}
                                </button>
                            ))}
                        </div>
                        <textarea
                            aria-label={tp('page.write_gift_message_optional')}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={2}
                            placeholder={tp('page.write_gift_message_optional')}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                        {sendError && (
                            <p role="alert" className="text-sm text-rose-600">
                                {sendError}
                            </p>
                        )}
                        {sendMsg && <p className="text-sm font-bold text-emerald-600">{sendMsg}</p>}
                        <button
                            onClick={sendGift}
                            className="w-full rounded-xl bg-teal-600 px-5 py-3 text-sm font-bold text-white hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                        >
                            {tp('page.send_gift_card_amount', { amount: formatKyat(amount) })}
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.sent_gift_cards')}</h2>
                        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                            {sentList.map((g, i) => (
                                <li key={i} className="flex items-center justify-between gap-3 py-3">
                                    <span>
                                        <span className="block text-sm font-bold text-slate-900 dark:text-white">{g.who}</span>
                                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                                            {g.when} · {g.status}
                                        </span>
                                    </span>
                                    <span className="font-extrabold text-slate-900 dark:text-white">{formatKyat(g.amount)}</span>
                                </li>
                            ))}
                            {sentList.length === 0 && <p className="py-3 text-sm text-slate-500 dark:text-slate-400">{tp('page.no_sent_gift_cards')}</p>}
                        </ul>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{tp('page.received_gift_cards')}</h2>
                        <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                            {receivedList.map((g, i) => (
                                <li key={i} className="flex items-center justify-between gap-3 py-3">
                                    <span>
                                        <span className="block text-sm font-bold text-slate-900 dark:text-white">
                                            {tp('page.from_sender', { name: g.who })}
                                        </span>
                                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                                            {g.when} · {g.status}
                                        </span>
                                    </span>
                                    <span className="font-extrabold text-teal-700 dark:text-teal-300">+{formatKyat(g.amount)}</span>
                                </li>
                            ))}
                            {receivedList.length === 0 && (
                                <p className="py-3 text-sm text-slate-500 dark:text-slate-400">{tp('page.no_received_gift_cards')}</p>
                            )}
                        </ul>
                    </div>
                </div>
            </div>
        </LmsShell>
    );
}
