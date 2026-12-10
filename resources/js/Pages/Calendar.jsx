import { hasNumber } from '@/amount';
// 日ごとの支出を色の濃淡で示し、選択した日の金額を表示する。
import Card from '@/Components/Card';
import MonthlySpendingEntry from '@/Components/MonthlySpendingEntry';
import { monthlySpendingUrl } from '@/monthlySpending';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const WEEKDAY_HEADERS = [
    { label: '日', colorClassName: 'text-red-700 dark:text-red-300' },
    { label: '月', colorClassName: '' },
    { label: '火', colorClassName: '' },
    { label: '水', colorClassName: '' },
    { label: '木', colorClassName: '' },
    { label: '金', colorClassName: '' },
    { label: '土', colorClassName: 'text-blue-700 dark:text-blue-300' },
];

// ヒートマップ凡例に使う濃淡クラス（薄い→濃い）
const HEATMAP_LEVEL_CLASSNAMES = [
    'bg-brand-500/5 dark:!bg-brand-500/10',
    'bg-brand-500/10 dark:!bg-brand-500/20',
    'bg-brand-500/20 dark:!bg-brand-500/30',
    'bg-brand-500/30 dark:!bg-brand-500/40',
];

// 支出額の大きさに応じてセルの背景の濃さを決める。
// その月の最大支出額を基準にした相対値で判定する。
function getHeatmapClassName(spendingAmount, maxSpendingAmount) {
    if (!(spendingAmount > 0)) {
        return '';
    }

    const spendingRatio = spendingAmount / maxSpendingAmount;

    if (spendingRatio > 0.75) return HEATMAP_LEVEL_CLASSNAMES[3];
    if (spendingRatio > 0.5)  return HEATMAP_LEVEL_CLASSNAMES[2];
    if (spendingRatio > 0.25) return HEATMAP_LEVEL_CLASSNAMES[1];
    return HEATMAP_LEVEL_CLASSNAMES[0];
}

// 月のカレンダーセルを作る。
// 月初の曜日ぶんだけ先頭に null（空セル）を詰め、
// 末尾も7の倍数になるまで null で埋めて、7列のグリッドに揃える。
function buildCalendarCells(year, month) {
    const firstDayWeekIndex = new Date(year, month - 1, 1).getDay(); // 0=日曜
    const daysInMonth = new Date(year, month, 0).getDate();

    const calendarCells = [];

    for (let blankIndex = 0; blankIndex < firstDayWeekIndex; blankIndex++) {
        calendarCells.push(null);
    }
    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
        calendarCells.push(dayNumber);
    }
    while (calendarCells.length % 7 !== 0) {
        calendarCells.push(null);
    }

    return calendarCells;
}

export default function Calendar() {
    return <MonthlySpendingEntry view="calendar" />;
}

export function CalendarView({
    year = new Date().getFullYear(),
    month = new Date().getMonth() + 1, // 1〜12
    dailySpending,
    dailyTransactions,
    monthlyTotal,
    recordCount,
    highSpendingDayCount,
    isGuest = false,
}) {
    // 表示中の月が今月であれば、今日の日付を初期選択にする
    const today = new Date();
    const isCurrentMonth =
        (today.getFullYear() === year && today.getMonth() + 1 === month);

    let initialSelectedDay = null;
    if (isCurrentMonth) {
        initialSelectedDay = today.getDate();
    }

    const [selectedDay, setSelectedDay] = useState(initialSelectedDay);
    useEffect(() => setSelectedDay(initialSelectedDay), [year, month]);
    const hasDailySpending = dailySpending != null && typeof dailySpending === 'object'
        && (!Array.isArray(dailySpending) || dailySpending.length === 0);
    const isDisconnected = !hasDailySpending;
    const selectedRecords = dailyTransactions?.[selectedDay] ?? [];
    const monthValue = `${year}-${String(month).padStart(2, '0')}`;
    const { url } = usePage();
    const requestedMonth = new URLSearchParams(url.split('?')[1]).get('month');
    const safeDailySpending = hasDailySpending ? dailySpending : {};

    const calendarCells = useMemo(() => {
        return buildCalendarCells(year, month);
    }, [year, month]);

    // ヒートマップの基準になる、その月の最大支出額。
    // 支出が1件もない月でも 0 除算にならないよう最低値を 1 にしている。
    const maxSpendingAmount = Math.max(
        1,
        ...Object.values(safeDailySpending),
    );
    const selectedSpendingAmount =
        selectedDay === null ? null : (safeDailySpending[selectedDay] ?? 0);

    return (
        <AuthenticatedLayout>
            <Head title="カレンダー" />

            <div className="mx-auto max-w-lg px-4 pb-8 pt-6 text-neutral-900 dark:text-neutral-100 sm:px-6">
                <header>
                    <h1 className="page-heading">
                        カレンダー
                    </h1>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        日ごとの支出を確認できます
                    </p>
                </header>
                <label className="mt-4 block text-sm">表示する月
                    <input type="month" value={monthValue} min="1900-01" max="9998-12" onChange={(event) => {
                        if (event.target.value) router.visit(monthlySpendingUrl('calendar', event.target.value), { preserveScroll: true });
                    }} className="mt-1 block min-h-11 w-full rounded-lg border-neutral-400 bg-white text-sm dark:border-neutral-600 dark:bg-neutral-900 dark:[color-scheme:dark]" />
                </label>
                {requestedMonth && requestedMonth !== monthValue && (
                    <p role="status" className="mt-2 text-sm">指定月のデータが届いていないため、{year}年{month}月を表示しています。</p>
                )}
                {isGuest && <p className="mt-3 text-sm"><Link href={route('login')} className="underline">ログイン</Link>すると、自分の記録を日付ごとに見返せます。</p>}
                {isDisconnected && <p role="status" className="mt-3 text-sm">日別データを受け取れていません。</p>}

                <Card
                    as="section"
                    className="mt-4 overflow-hidden border border-neutral-200 dark:border-neutral-800"
                >
                    <div className="flex items-end justify-between gap-4 px-4 py-3">
                        <div>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                対象年月
                            </p>
                            <p className="mt-1 text-lg font-bold dark:text-neutral-50">
                                {year}年{month}月
                            </p>
                        </div>
                        <div className="min-w-0 text-right">
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                記録した支出
                            </p>
                            <p
                                className={[
                                    'mt-1 truncate text-xl font-extrabold tabular-nums',
                                    'dark:text-neutral-50 sm:text-2xl',
                                ].join(' ')}
                            >
                                {isDisconnected || isGuest || !hasNumber(monthlyTotal) ? '—' : `¥${Number(monthlyTotal).toLocaleString('ja-JP')}`}
                            </p>
                        </div>
                    </div>
                    <div
                        className={[
                            'flex items-center justify-between gap-3 border-t',
                            'border-neutral-100 px-4 py-2 text-[11px]',
                            'dark:border-neutral-800',
                        ].join(' ')}
                    >
                        {!isDisconnected && !isGuest && (
                            <p className="font-bold text-brand-600 dark:text-brand-300">
                                {hasNumber(recordCount) && `${recordCount}件の記録`}
                                {!hasNumber(recordCount) && hasNumber(highSpendingDayCount) && `支出があった日：${highSpendingDayCount}日`}
                            </p>
                        )}
                        <p className="text-neutral-400 dark:text-neutral-400">
                            {dailyTransactions == null ? '日付を押すと支出合計を表示' : '日付を押すと明細を表示'}
                        </p>
                    </div>
                </Card>

                <section
                    className={[
                        '-mx-4 mt-3 overflow-hidden rounded-2xl border',
                        'border-neutral-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]',
                        'dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none sm:mx-0',
                    ].join(' ')}
                >
                    <div
                        className={[
                            'grid grid-cols-7 bg-ivory py-2.5 text-center',
                            'text-xs font-bold text-neutral-500',
                            'dark:bg-neutral-950 dark:text-neutral-300',
                        ].join(' ')}
                    >
                        {WEEKDAY_HEADERS.map((weekday) => (
                            <span
                                key={weekday.label}
                                className={weekday.colorClassName}
                            >
                                {weekday.label}
                            </span>
                        ))}
                    </div>

                    <div
                        className={[
                            'grid grid-cols-7 gap-px border-t border-neutral-200',
                            'bg-neutral-200 dark:border-neutral-800 dark:bg-neutral-800',
                        ].join(' ')}
                    >
                        {calendarCells.map((dayNumber, cellIndex) => {
                            const isBlankCell = (dayNumber === null);

                            if (isBlankCell) {
                                return (
                                    <div
                                        key={cellIndex}
                                        aria-hidden="true"
                                        className={[
                                            'min-h-14 min-w-0 bg-neutral-50/80',
                                            'dark:bg-neutral-950/80 sm:min-h-16',
                                        ].join(' ')}
                                    />
                                );
                            }

                            const spendingAmount =
                                safeDailySpending[dayNumber];
                            const isSelected = (dayNumber === selectedDay);
                            const isToday =
                                isCurrentMonth && dayNumber === today.getDate();
                            const weekdayIndex = cellIndex % 7;
                            const isSunday = weekdayIndex === 0;
                            const isSaturday = weekdayIndex === 6;
                            const heatmapClassName =
                                getHeatmapClassName(spendingAmount, maxSpendingAmount);
                            // 正の支出だけを表示し、0や負数が文字として残るのを防ぐ。
                            const hasSpendingAmount = spendingAmount > 0;

                            let dayDescription =
                                `${year}年${month}月${dayNumber}日`;
                            if (isToday) {
                                dayDescription += '、今日';
                            }
                            if (hasSpendingAmount) {
                                dayDescription +=
                                    `、支出${spendingAmount.toLocaleString()}円`;
                            } else {
                                dayDescription += isDisconnected || isGuest ? '、データ未表示' : '、記録なし';
                            }

                            let dayNumberClassName =
                                'text-neutral-700 dark:text-neutral-200';
                            if (isSelected) {
                                dayNumberClassName = [
                                    'bg-brand-600 font-bold text-white shadow-sm',
                                    'dark:bg-neutral-100 dark:text-neutral-900',
                                ].join(' ');
                            } else if (isToday) {
                                dayNumberClassName = [
                                    'font-semibold text-brand-700 ring-2 ring-inset',
                                    'ring-brand-500 dark:text-brand-300 dark:ring-brand-400',
                                ].join(' ');
                            } else if (isSunday) {
                                dayNumberClassName =
                                    'text-red-700 dark:text-red-300';
                            } else if (isSaturday) {
                                dayNumberClassName =
                                    'text-blue-700 dark:text-blue-300';
                            }

                            return (
                                <button
                                    key={cellIndex}
                                    type="button"
                                    onClick={() => setSelectedDay(dayNumber)}
                                    aria-pressed={isSelected}
                                    aria-label={dayDescription}
                                    className={[
                                        'flex h-full min-h-14 min-w-0 w-full',
                                        'touch-manipulation flex-col items-center',
                                        'bg-white px-0.5 py-1 text-center transition',
                                        'hover:ring-1 hover:ring-inset hover:ring-neutral-300',
                                        'focus-visible:relative focus-visible:z-10',
                                        'focus-visible:outline-none focus-visible:ring-2',
                                        'focus-visible:ring-inset focus-visible:ring-brand-500',
                                        'active:brightness-95 dark:bg-neutral-900',
                                        'dark:hover:ring-neutral-600',
                                        'dark:focus-visible:ring-brand-300 sm:min-h-16 sm:py-2',
                                        heatmapClassName,
                                    ].join(' ')}
                                >
                                    <span
                                        className={[
                                            'flex size-8 shrink-0 items-center justify-center',
                                            'rounded-full text-sm font-medium tabular-nums',
                                            dayNumberClassName,
                                        ].join(' ')}
                                    >
                                        {dayNumber}
                                    </span>

                                    {hasSpendingAmount && (
                                        <span
                                            className={[
                                                'mt-auto max-w-full truncate whitespace-nowrap',
                                                'text-[10px] font-bold tabular-nums text-expense',
                                                'dark:text-red-300',
                                            ].join(' ')}
                                        >
                                            ¥{spendingAmount.toLocaleString()}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <p
                        className={[
                            'flex items-center justify-between border-t border-neutral-100',
                            'bg-white px-4 py-2 text-[11px] text-neutral-400',
                            'dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400',
                        ].join(' ')}
                    >
                        少ない
                        <span className="flex gap-1">
                            {HEATMAP_LEVEL_CLASSNAMES.map((levelClassName) => (
                                <span
                                    key={levelClassName}
                                    aria-hidden="true"
                                    className={[
                                        'size-3 rounded-full border border-neutral-200',
                                        'dark:border-neutral-700',
                                        levelClassName,
                                    ].join(' ')}
                                />
                            ))}
                        </span>
                        多い
                    </p>
                </section>

                <Card
                    as="section"
                    aria-live="polite"
                    className="mt-4 border border-neutral-200 p-4 dark:border-neutral-800"
                >
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        選択日の支出
                    </p>
                    {isGuest || isDisconnected ? (
                        <p className="mt-2 text-sm">{isGuest ? 'ログイン後に日別の記録を表示します。' : '日別の記録は未接続です。'}</p>
                    ) : selectedDay === null ? (
                        <p className="mt-2 text-sm font-semibold text-neutral-700 dark:text-neutral-200">
                            日付を選択してください
                        </p>
                    ) : (
                        <div className="mt-2 flex items-end justify-between gap-3">
                            <p className="font-bold dark:text-neutral-50">
                                {year}年{month}月{selectedDay}日
                            </p>
                            {selectedSpendingAmount > 0 ? (
                                <p className="shrink-0 text-sm text-neutral-600 dark:text-neutral-300">
                                    支出：
                                    <span className="font-bold tabular-nums text-expense dark:text-red-300">
                                        {selectedSpendingAmount.toLocaleString()}円
                                    </span>
                                </p>
                            ) : (
                                <p className="text-sm text-neutral-500 dark:text-neutral-400">
                                    支出の記録はありません
                                </p>
                            )}
                        </div>
                    )}
                    {!isGuest && !isDisconnected && selectedDay !== null && dailyTransactions != null && (
                        <ul aria-label="選択日の支出明細" className="mt-3 divide-y divide-neutral-200 dark:divide-neutral-700">
                            {selectedRecords.map((record) => <li key={record.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                                <div className="min-w-0"><p className="text-xs text-neutral-600 dark:text-neutral-400">{record.date}</p><p className="break-words font-medium">{record.title}</p></div>
                                <span className="shrink-0 tabular-nums">¥{Number(record.amount).toLocaleString('ja-JP')}</span>
                            </li>)}
                        </ul>
                    )}
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}
