// 取引一覧が返す購入日は UTC の YYYY-MM-DD または ISO 日時。端末の時差で日をずらさない。
export function reportingMonth(value) {
    if (/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(value ?? '')) return value;
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
}

export function monthlySpendingUrl(view, month) {
    return route('transactions.index', { type: 'expense', view, month: reportingMonth(month) });
}

export function dashboardTransactionsUrl() {
    return route('transactions.index', { view: 'home' });
}

// 検索結果や収入だけの一覧を、月全体の集計に使わない。
export function transactionView(view, filters) {
    if (filters?.search) return null;
    if (view === 'home' && filters?.type === 'all') return view;
    if ((view === 'calendar' || view === 'report') && filters?.type === 'expense') return view;
    return null;
}

export function summarizeSpending(transactions, month) {
    const dailySpending = {};
    const dailyTransactions = {};
    const totals = new Map();
    let monthlyTotal = 0;
    let recordCount = 0;
    for (const row of transactions) {
        const date = row.date?.slice(0, 10);
        const amount = Number(row.amount);
        if (row.type !== 'expense' || !date?.startsWith(month + '-') || !Number.isSafeInteger(amount) || amount <= 0) continue;
        const day = Number(date.slice(8));
        dailySpending[day] = (dailySpending[day] ?? 0) + amount;
        dailyTransactions[day] ??= [];
        dailyTransactions[day].push({ id: row.id, title: row.title, date, amount });
        const category = row.category || 'その他';
        totals.set(category, (totals.get(category) ?? 0) + amount);
        monthlyTotal += amount;
        recordCount++;
    }
    const categories = Array.from(totals, ([name, amount]) => ({ key: name, name, amount }));
    const [year, monthNumber] = month.split('-').map(Number);
    return {
        calendar: { year, month: monthNumber, dailySpending, dailyTransactions, monthlyTotal, recordCount },
        report: { month, categories },
    };
}
