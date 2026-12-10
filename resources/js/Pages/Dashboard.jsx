import { CalendarIcon, CameraIcon, ChevronRightIcon, InfoIcon, ListIcon, TagIcon } from '@/Components/Icons';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useCategoryNames } from '@/accountPreferences';
import { dashboardTransactionsUrl, monthlySpendingUrl, reportingMonth, summarizeSpending } from '@/monthlySpending';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

const yen = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY' });
const sectionWidth = 'mx-auto w-full max-w-2xl px-4 sm:px-7';
const textLink = 'inline-flex min-h-11 items-center gap-1 rounded font-semibold text-brand-700 hover:underline dark:text-brand-300';

export default function Dashboard({ summary, isGuest = false }) {
    const signedIn = Boolean(usePage().props.auth?.user) && !isGuest;
    useEffect(() => {
        // /dashboard は取引を返さない。ログイン後だけ本人の取引が届く既存の画面へ移る。
        if (signedIn) window.location.replace(dashboardTransactionsUrl());
    }, [signedIn]);
    return <DashboardView loading={signedIn} summary={signedIn ? summary : null} />;
}

function SpendingRing({ amount, count, day, daysInMonth }) {
    const daysLeft = daysInMonth - day;
    const amountLabel = amount == null ? '—' : yen.format(amount);
    return (
        <div className="relative mx-auto grid size-52 place-items-center sm:size-60">
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 200 200" role="img"
                aria-label={`月末まで残り${daysLeft}日（今月は${daysInMonth}日間）`}>
                <circle cx="100" cy="100" r="92" fill="none" strokeWidth="12" className="stroke-brand-200/70 dark:stroke-brand-800" />
                {daysLeft > 0 && <circle cx="100" cy="100" r="92" fill="none" strokeWidth="12" strokeLinecap="round"
                    pathLength="100" strokeDasharray={`${100 * daysLeft / daysInMonth} 100`}
                    className="stroke-brand-600 dark:stroke-brand-400" />}
            </svg>
            <div className="relative flex max-w-[81%] flex-col items-center text-center">
                <p className="text-sm font-semibold">今月の支出</p>
                <p className={`my-1 font-bold leading-tight tracking-tight tabular-nums ${amountLabel.length > 10 ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-4xl'}`}>{amountLabel}</p>
                {count != null && <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">{count}件の支出</p>}
                <div className="mt-2 w-full min-w-24 border-t border-neutral-200 pt-2 dark:border-neutral-700">
                    <p className="text-xs text-neutral-600 dark:text-neutral-300">月末まで</p>
                    <p className="text-sm">残り <strong className="text-lg text-brand-700 dark:text-brand-300">{daysLeft}日</strong></p>
                </div>
            </div>
        </div>
    );
}

function RecentActivity({ records, emptyText }) {
    // 曲線上の印と、その下の取引を同じ列の中央にそろえる。
    const points = records.map((record, index) => {
        const position = (index + 0.5) / records.length;
        return { record, y: 2 + 112 * position * (1 - position) };
    });
    return (
        <section aria-label="今月の直近の取引" className="mx-auto -mt-2 w-full max-w-lg pb-1">
            <svg viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true" className="block h-9 w-full overflow-visible">
                <path d="M 0 2 Q 150 58 300 2" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-brand-200 dark:stroke-brand-800" />
            </svg>
            {points.length ? (
                <ul className="grid auto-cols-fr grid-flow-col text-center text-xs">
                    {points.map(({ record, y }) => {
                        const income = record.type === 'income';
                        const date = record.date.slice(0, 10);
                        return (
                            <li key={record.id} className="min-w-0 px-1" style={{ marginTop: y - 40 }}>
                                <span aria-hidden="true" className={`mx-auto mb-1 block size-2 rounded-full ${income ? 'bg-brand-400' : 'bg-brand-700 dark:bg-brand-300'}`} />
                                <time dateTime={date} className="text-neutral-600 dark:text-neutral-300">{Number(date.slice(5, 7))}/{Number(date.slice(8))}</time>
                                <p title={record.title} className="my-0.5 truncate font-medium">{record.title}</p>
                                <p className={`break-all font-semibold tabular-nums ${income ? 'text-brand-700 dark:text-brand-300' : 'text-neutral-600 dark:text-neutral-300'}`}>
                                    <span className="sr-only">{income ? '収入' : '支出'}</span>{income ? '+' : '−'}{yen.format(record.amount)}
                                </p>
                            </li>
                        );
                    })}
                </ul>
            ) : <p role="status" className="mt-1 text-center text-sm text-neutral-600 dark:text-neutral-300">{emptyText}</p>}
        </section>
    );
}

function CategoryBreakdown({ categories, total, href, emptyText }) {
    const { names } = useCategoryNames();
    const topCategories = [...categories].sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name, 'ja')).slice(0, 3);
    return (
        <section className="rounded-2xl border border-neutral-200 bg-white px-4 pb-5 pt-2 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 sm:px-6">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold sm:text-xl">今月のよく使うカテゴリ</h2>
                <Link href={href} className={`${textLink} shrink-0 text-sm`}>すべて見る <ChevronRightIcon size={15} /></Link>
            </div>
            {topCategories.length ? (
                <ul className="mt-2 space-y-3">
                    {topCategories.map((category) => {
                        const share = 100 * category.amount / total;
                        return (
                            <li key={category.key} className="grid grid-cols-[minmax(3rem,1fr)_minmax(1.5rem,2fr)_3rem_auto] items-center gap-x-2 text-sm sm:gap-x-4">
                                <span className="break-words font-semibold">{names[category.name] ?? category.name}</span>
                                <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-[#e4ece5] dark:bg-neutral-700">
                                    <span className="block h-full rounded-full bg-[#339858] dark:bg-brand-400" style={{ width: `${share}%` }} />
                                </span>
                                <span className="text-right tabular-nums text-neutral-600 dark:text-neutral-300">{share < 1 ? '1%未満' : Math.round(share) + '%'}</span>
                                <strong className="min-w-14 text-right tabular-nums">{yen.format(category.amount)}</strong>
                            </li>
                        );
                    })}
                </ul>
            ) : <p className="mt-2 flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300"><TagIcon size={18} />{emptyText}</p>}
        </section>
    );
}

function MySpace({ calendarHref }) {
    const actions = [
        { title: '支出を入力', detail: 'レシート・手入力', href: route('readings.index'), icon: CameraIcon },
        { title: 'カレンダー', detail: '日ごとの支出', href: calendarHref, icon: CalendarIcon },
        { title: '取引一覧', detail: '収支を検索', href: route('transactions.index'), icon: ListIcon },
    ];
    return (
        <section className="mt-6">
            <h2 className="mb-3 text-xl font-bold">マイスペース</h2>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {actions.map(({ title, detail, href, icon: Icon }, index) => (
                    <Link key={title} href={href} className={`flex min-w-0 flex-col items-start gap-2 rounded-xl border p-3 shadow-sm hover:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-600 sm:p-4 ${index === 0 ? 'border-brand-200 bg-brand-50 dark:border-brand-800 dark:bg-brand-800/25' : 'border-neutral-200 bg-white dark:border-neutral-700 dark:bg-neutral-900'}`}>
                        <span className="text-brand-700 dark:text-brand-300"><Icon size={22} /></span>
                        <strong className="text-sm sm:text-base">{title}</strong>
                        <span className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">{detail}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export function DashboardView({ transactions, summary, loading = false }) {
    const signedIn = Boolean(usePage().props.auth?.user);
    const today = new Date();
    const month = reportingMonth();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const hasRecords = signedIn && Array.isArray(transactions);
    const monthlyRecords = hasRecords ? transactions.filter((row) => row.date?.startsWith(month + '-')) : [];
    // 支出はISO日時、収入は日付で届くので、年月日の部分をそろえて並べる。
    const latestRecords = [...monthlyRecords].sort((a, b) => b.date.slice(0, 10).localeCompare(a.date.slice(0, 10))).slice(0, 3);
    const { calendar, report } = summarizeSpending(monthlyRecords, month);
    const reportHref = signedIn ? monthlySpendingUrl('report', month) : route('reports.index');
    const calendarHref = signedIn ? monthlySpendingUrl('calendar', month) : route('calendar.index');
    let activityMessage = '今月の取引はまだありません。';
    let categoryMessage = '今月の支出を入力すると、カテゴリ別の内訳が表示されます。';
    if (loading) {
        activityMessage = '今月の取引を読み込んでいます…';
        categoryMessage = '内訳を読み込んでいます…';
    } else if (!signedIn) {
        activityMessage = 'ログインすると、ご自身の取引を確認できます。';
        categoryMessage = 'ログイン後に支出の内訳が表示されます。';
    } else if (!hasRecords) {
        activityMessage = '取引を取得できませんでした。画面を再読み込みしてください。';
        categoryMessage = 'カテゴリの内訳を表示できません。';
    }
    return (
        <AuthenticatedLayout>
            <Head title="ホーム" />
            <div className="min-h-[calc(100vh-8.5rem)] bg-white pb-6 text-neutral-950 dark:bg-neutral-950 dark:text-neutral-50">
                <div className="bg-[#edf4ef] dark:bg-brand-800/25">
                    <div className={`${sectionWidth} flex min-h-10 items-center gap-3 py-2 text-sm`}>
                        <p className="font-bold">{today.getFullYear()}年{today.getMonth() + 1}月</p>
                        <p className="border-l border-neutral-400/50 pl-3 text-neutral-600 dark:text-neutral-300">{today.getMonth() + 1}月{today.getDate()}日現在</p>
                    </div>
                </div>
                <div className={sectionWidth}>
                    <section className="pb-5 pt-4" aria-labelledby="monthly-overview">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1">
                                <h1 id="monthly-overview" className="text-2xl font-bold">今月の状況</h1>
                                <details className="relative">
                                    <summary aria-label="集計について" className="grid size-11 cursor-pointer list-none place-items-center rounded-full text-neutral-500 hover:text-brand-700 [&::-webkit-details-marker]:hidden"><InfoIcon size={18} /></summary>
                                    <p className="absolute left-1/2 top-full z-10 w-52 -translate-x-1/2 rounded-xl border border-neutral-200 bg-white p-3 text-xs leading-relaxed shadow-md dark:border-neutral-700 dark:bg-neutral-900">金額は今月記録した支出の合計です。リングは今月のうち月末までに残っている日数の割合を示します。</p>
                                </details>
                            </div>
                            <Link href={signedIn ? route('readings.index') : route('login')} className="rounded-full border border-brand-700 px-4 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50 dark:border-brand-400 dark:text-brand-200 dark:hover:bg-brand-800/50">
                                {signedIn ? '支出を入力' : 'ログイン'}
                            </Link>
                        </div>
                        <SpendingRing amount={hasRecords ? calendar.monthlyTotal : summary?.monthlyTotal} count={hasRecords ? calendar.recordCount : summary?.recordCount} day={today.getDate()} daysInMonth={daysInMonth} />
                        <RecentActivity records={latestRecords} emptyText={activityMessage} />
                    </section>
                    <CategoryBreakdown categories={report.categories} total={calendar.monthlyTotal} href={reportHref} emptyText={categoryMessage} />
                    <MySpace calendarHref={calendarHref} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
