import { hasNumber } from '@/amount';
import SeasonalLandscape from '@/Components/SeasonalLandscape';
import Card from '@/Components/Card';
import { ChevronRightIcon } from '@/Components/Icons';
import TransactionItem from '@/Components/TransactionItem';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Dashboard({ summary, isGuest = false }) {
    const recentTransactions = summary?.recentTransactions;
    const month = typeof summary?.month === 'string' ? summary.month.trim() : '';
    const hasMonthlyTotal = hasNumber(summary?.monthlyTotal);
    const count = hasNumber(summary?.recordCount) ? Number(summary.recordCount) : null;
    const hasRecordCount = Number.isInteger(count) && count >= 0;
    const hasRecentList = Array.isArray(recentTransactions);

    return (
        <AuthenticatedLayout>
            <Head title="ホーム" />
            <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6 sm:py-8 text-neutral-900 dark:text-neutral-100">
                <SeasonalLandscape className="mb-5 min-h-48 rounded-2xl p-5 shadow-sm sm:min-h-64 sm:p-8">
                    <h1 className="mt-3 font-serif text-2xl font-bold tracking-wide sm:text-4xl">お金から、自分を知る。</h1>
                    <p className="mt-2 max-w-md text-sm font-medium leading-relaxed text-white">使ってよかったお金を、一つから振り返ってみませんか。</p>
                </SeasonalLandscape>

                {isGuest ? (
                    <Card as="section" className="p-5">
                        <h2 className="text-base font-bold">記録を始める前に、試してみる</h2>
                        <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">取引一覧でサンプルを一つ選ぶだけ。自分が大事にしたい使い方を考えられます。</p>
                        <Link href={route('transactions.index')} className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-brand-200 bg-brand-50 px-3 text-sm font-bold text-brand-700 hover:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:border-brand-700 dark:bg-brand-800/40 dark:text-brand-200 dark:hover:bg-brand-800">サンプルで振り返りを試す →</Link>
                        <p className="mt-3 flex gap-4 text-sm"><Link className="underline" href={route('login')}>ログイン</Link><Link className="underline" href={route('register')}>新規登録</Link></p>
                    </Card>
                ) : (
                    <Card as="section" className="p-5">
                        <h2 className="text-base font-bold">{month ? `${month}に記録した支出` : '支出の集計'}</h2>
                        {hasMonthlyTotal ? (
                            <p className="mt-4 break-words text-3xl font-bold tabular-nums text-brand-700 dark:text-brand-200">¥{Number(summary.monthlyTotal).toLocaleString('ja-JP')}</p>
                        ) : (
                            <p role="status" className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">支出の合計金額を受け取れていません。</p>
                        )}
                        {hasRecordCount && <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">{count}件の記録</p>}
                        {hasMonthlyTotal && <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">記録した分の合計です。記録がない日のお金の使い方は含みません。</p>}
                    </Card>
                )}

                {!isGuest && <Card as="section" className="mt-4 p-5">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-sm font-bold">最近の支出</h2>
                        <Link href={route('transactions.index')} className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-3 text-sm font-bold text-brand-700 hover:bg-brand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 dark:border-brand-700 dark:bg-brand-800/40 dark:text-brand-200 dark:hover:bg-brand-800">
                            一覧・振り返り <ChevronRightIcon size={14} />
                        </Link>
                    </div>
                    {hasRecentList && recentTransactions.length > 0 && (
                        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                            {recentTransactions.map((transaction) => <TransactionItem key={transaction.id} transaction={transaction} />)}
                        </div>
                    )}
                    {!hasRecentList && <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">最近の支出明細を受け取れていません。</p>}
                    {hasRecentList && recentTransactions.length === 0 && (
                        <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">最近の支出の記録はありません。下の「読み取り」から入力できます。「一覧・振り返り」ではサンプルも試せます。</p>
                    )}
                </Card>}
            </div>
        </AuthenticatedLayout>
    );
}
