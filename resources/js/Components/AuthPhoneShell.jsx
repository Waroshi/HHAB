import BrandName from '@/Components/BrandName';
import SeasonalLandscape from '@/Components/SeasonalLandscape';
import { Head, Link } from '@inertiajs/react';

export default function AuthPhoneShell({ title, instructions, status, footer, homeLink = false, children }) {
    return (
        <main className="grid min-h-dvh items-start justify-items-center sm:place-items-center bg-ivory text-ink dark:bg-neutral-950 dark:text-neutral-100 sm:p-6">
            <div className="grid w-full max-w-4xl overflow-hidden bg-white shadow-sm dark:bg-neutral-900 sm:rounded-3xl sm:border sm:border-sand sm:shadow-xl dark:sm:border-neutral-700 md:grid-cols-[0.95fr_1fr]">
                <SeasonalLandscape className="min-h-[max(14rem,32svh)] p-6 sm:min-h-60 md:min-h-[31rem] md:p-9">
                    <div className="absolute left-5 top-4 rounded-xl bg-brand-800 px-3 py-2 text-white md:left-8 md:top-8">
                        {homeLink ? <Link href="/" aria-label="HHAB トップへ"><BrandName /></Link> : <BrandName />}
                    </div>
                    <p className="mt-2 font-serif text-2xl font-bold leading-snug tracking-wide text-white md:text-3xl">
                        季節と暮らす、<br />パーソナル家計簿
                    </p>
                </SeasonalLandscape>
                <div className="self-center px-6 py-7 sm:p-9 md:p-10">
                    <Head title={title} />
                    <h1 className="page-heading">{title}</h1>
                    {instructions && <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">{instructions}</p>}
                    {status && <p role="status" className="mt-4 rounded-lg bg-brand-50 p-3 text-sm text-brand-800 dark:bg-brand-800 dark:text-white">{status}</p>}
                    <div className="mt-6">{children}</div>
                    {footer && <div className="mt-6 border-t border-sand pt-4 text-center text-sm dark:border-neutral-700">{footer}</div>}
                </div>
            </div>
        </main>
    );
}
