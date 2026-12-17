import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { monthlySpendingUrl } from '@/monthlySpending';
import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect } from 'react';

export default function MonthlySpendingEntry({ view }) {
    const { props, url } = usePage();
    const title = view === 'calendar' ? 'カレンダー' : 'レポート';
    const signedIn = Boolean(props.auth?.user);
    const month = new URLSearchParams(url.split('?')[1]).get('month');
    const href = monthlySpendingUrl(view, month);
    useEffect(() => {
        // 入口を直接開いたときも、取引データを持つページから確実に表示を始める。
        if (signedIn) window.location.replace(href);
    }, [signedIn, href]);
    return (
        <AuthenticatedLayout>
            <Head title={title} />
            <section className="mx-auto max-w-md space-y-4 px-5 py-6">
                <h1 className="text-2xl font-bold">{title}</h1>
                {signedIn
                    ? <Link href={href} replace className="underline">支出を読み込む</Link>
                    : <Link href={route('login')} className="underline">ログインして記録を見る</Link>}
            </section>
        </AuthenticatedLayout>
    );
}
