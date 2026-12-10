import { CATEGORY_OPTIONS, useCategoryNames } from '@/accountPreferences';
import { useState } from 'react';

export default function CategorySettings() {
    const { names, saveNames } = useCategoryNames();
    const [draft, setDraft] = useState(null);
    const [message, setMessage] = useState('');
    const fields = draft ?? names;

    function save(event) {
        event.preventDefault();
        const next = {};
        for (const original of CATEGORY_OPTIONS) {
            next[original] = fields[original].trim();
        }
        const labels = Object.values(next);
        if (labels.includes('') || new Set(labels).size !== labels.length) {
            setMessage('それぞれ異なる名前を入力してください。');
            return;
        }
        if (saveNames(next)) {
            setDraft(null);
            setMessage('カテゴリ名を保存しました。');
        } else {
            setMessage('このブラウザには保存できませんでした。');
        }
    }

    return (
        <form onSubmit={save} className="space-y-3 px-4 pb-4 text-sm">
            <p className="text-neutral-600 dark:text-neutral-300">手入力・取引一覧・レポートの表示名を変更できます。このブラウザで過去の記録にも反映されます。DBに保存する分類は左の5種類です。</p>
            {CATEGORY_OPTIONS.map((original) => (
                <label key={original} className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-2">
                    <span>{original}</span>
                    <input required maxLength={24} value={fields[original]} aria-label={`${original}の表示名`}
                        className="min-h-11 rounded-lg border-neutral-400 text-sm dark:bg-neutral-800"
                        onChange={(event) => {
                            setDraft({ ...fields, [original]: event.target.value });
                            setMessage('');
                        }} />
                </label>
            ))}
            <div className="flex flex-wrap gap-2">
                <button type="submit" className="min-h-11 rounded-lg bg-brand-700 px-3 font-bold text-white">カテゴリ名を保存</button>
                <button type="button" className="min-h-11 rounded-lg border px-3" onClick={() => {
                    setDraft(Object.fromEntries(CATEGORY_OPTIONS.map((name) => [name, name])));
                    setMessage('標準の名前を適用するには保存してください。');
                }}>標準に戻す</button>
            </div>
            <p role="status" className="empty:hidden">{message}</p>
        </form>
    );
}
