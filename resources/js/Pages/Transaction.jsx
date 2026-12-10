import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useCategoryNames } from '@/accountPreferences';
import { reportingMonth, summarizeSpending, transactionView } from '@/monthlySpending';
import { CalendarView } from './Calendar';
import { DashboardView } from './Dashboard';
import { ReportView } from './Report';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

export default function Transaction(props) {
    const { url, props: shared } = usePage();
    const query = new URLSearchParams(url.split('?')[1]);
    const view = transactionView(query.get('view'), props.filters);
    if (view === 'home') {
        return <DashboardView transactions={shared.auth?.user ? props.transactions : undefined} />;
    }
    if (!shared.auth?.user) return <TransactionList {...props} transactions={[]} isGuest />;
    if (view === 'calendar' || view === 'report') {
        const summary = summarizeSpending(props.transactions, reportingMonth(query.get('month')));
        if (view === 'calendar') return <CalendarView {...summary.calendar} />;
        return <ReportView report={summary.report} />;
    }
    return <TransactionList {...props} />;
}

function TransactionList({
    transactions = [],
    filters = { search: '', type: 'all' },
    currentMonth = '',
    isGuest = false,
    flash = {},
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const { names } = useCategoryNames();
    const hasFilters = Boolean(filters.search || filters.type !== 'all');
    useEffect(() => setSearch(filters.search ?? ''), [filters.search]);

    const clearFilters = () => {
        setSearch('');
        applyFilters({ search: '', type: 'all' });
    };

    const groupedTransactions = useMemo(() => {
        return transactions.reduce((groups, transaction) => {
            const date = formatDate(transaction.date);

            if (!groups[date]) {
                groups[date] = [];
            }

            groups[date].push(transaction);

            return groups;
        }, {});
    }, [transactions]);

    const applyFilters = (nextFilters) => {
        router.get(
            route('transactions.index'),
            {
                search,
                type: filters.type,
                ...nextFilters,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const submitSearch = (e) => {
        e.preventDefault();
        applyFilters({ search });
    };

    return (
        <AuthenticatedLayout>
        <div className="px-5 pb-8 pt-6 text-neutral-900 dark:text-neutral-100">
            <Head title="取引一覧" />

            <section className="mx-auto max-w-2xl">
                <h1 className="page-heading">取引一覧</h1>
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                    {currentMonth}
                </p>
                {flash.success && <p role="status" className="mt-4 rounded-xl bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-800/40 dark:text-brand-200">{flash.success}</p>}
                {isGuest && <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">自分の取引を確認するには<Link href={route('login')} className="underline">ログイン</Link>してください。</p>}

                <form onSubmit={submitSearch} className="mt-6">
                    <input
                        aria-label="店舗名・メモ・金額で検索"
                        type="search"
                        maxLength={255}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="店舗名・メモ・金額で検索"
                        className="w-full rounded-full border border-neutral-400 bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-neutral-500 focus:ring-2 focus:ring-brand-600 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-400"
                    />
                </form>

                <div className="mt-5 flex gap-2">
                    <FilterButton
                        active={filters.type === 'all'}
                        onClick={() => applyFilters({ type: 'all' })}
                    >
                        すべて
                    </FilterButton>
                    <FilterButton
                        active={filters.type === 'expense'}
                        onClick={() => applyFilters({ type: 'expense' })}
                    >
                        支出
                    </FilterButton>
                    <FilterButton
                        active={filters.type === 'income'}
                        onClick={() => applyFilters({ type: 'income' })}
                    >
                        収入
                    </FilterButton>
                </div>

                {hasFilters && <button type="button" onClick={clearFilters} className="mt-3 min-h-11 rounded-lg px-2 text-sm text-brand-700 underline focus-visible:ring-2 focus-visible:ring-brand-600 dark:text-brand-200">検索・収支の条件を解除</button>}
                {transactions.length === 0 && <p role="status" className="mt-4 rounded-xl border border-neutral-300 p-4 text-sm dark:border-neutral-700">{isGuest ? 'ログイン前のため、自分の取引は表示していません。' : hasFilters ? '現在の検索・収支の条件に一致する取引がありません。条件を解除すると、ほかの記録を確認できます。' : 'まだ取引の記録がありません。下の「読み取り」から支出を入力できます。'}</p>}

                <div className="mt-8 space-y-8">
                    {Object.entries(groupedTransactions).map(([date, items]) => (
                        <section key={date}>
                            <h2 className="text-base font-bold text-neutral-600 dark:text-neutral-300">
                                {date}
                            </h2>

                            <div className="mt-4 space-y-4">
                                {items.map((transaction) => (
                                    <TransactionCard
                                        key={transaction.id}
                                        transaction={transaction}
                                        categoryLabel={transaction.type === 'expense' ? names[transaction.category] ?? transaction.category : transaction.category}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </section>

        </div>
        </AuthenticatedLayout>
    );
}

function FilterButton({ active, onClick, children }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={`min-h-11 flex-1 rounded-full px-2 py-3 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${active ? 'bg-brand-700 text-white dark:bg-brand-200 dark:text-neutral-950' : 'bg-white text-neutral-700 ring-1 ring-inset ring-neutral-400 dark:bg-neutral-900 dark:text-neutral-200 dark:ring-neutral-600'}`}
        >
            {children}
        </button>
    );
}

function TransactionCard({ transaction, categoryLabel }) {
    const isIncome = transaction.type === 'income';

    return (
        <article className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-4 shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
            <div
                aria-hidden="true" className={`h-8 w-8 shrink-0 rounded-full ${
                    isIncome ? 'bg-purple-100' : 'bg-emerald-50'
                }`}
            />

            <div className="min-w-0 flex-1">
                <h3 className="break-words text-sm font-bold">
                    {transaction.title}
                </h3>
                <p className="mt-1 text-xs text-gray-600 dark:text-neutral-300">
                    {categoryLabel}
                </p>
            </div>

            <p
                className={`shrink-0 text-sm font-bold tabular-nums ${
                    isIncome ? 'text-blue-700 dark:text-blue-300' : 'text-red-700 dark:text-red-300'
                }`}
            >
                {isIncome ? '+' : '-'}¥{Number(transaction.amount).toLocaleString()}
            </p>
        </article>
    );
}

function formatDate(dateText) {
    const [year, month, day] = dateText.slice(0, 10).split('-');
    return `${year}年${Number(month)}月${Number(day)}日`;
}
