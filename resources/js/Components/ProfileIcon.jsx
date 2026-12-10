import { useBrowserPreference } from '@/accountPreferences';
import { usePage } from '@inertiajs/react';
import { useState } from 'react';

const icons = [
    ['initial', '頭文字', ''],
    ['leaf', '若葉', '🌱'],
    ['coffee', 'コーヒー', '☕'],
    ['cat', '猫', '🐈'],
    ['flower', '花', '🌸'],
];

export default function ProfileIcon({ editable = false }) {
    const user = usePage().props.auth?.user;
    const [saved, save] = useBrowserPreference('profile-icon');
    const [message, setMessage] = useState('');
    const selected = icons.find(([id]) => id === saved) ?? icons[0];
    const initial = Array.from(user?.name?.trim() || '未')[0];

    if (!editable) return <span aria-hidden="true">{selected[2] || initial}</span>;

    return (
        <fieldset className="mb-6">
            <legend className="mb-1 text-lg font-medium">プロフィールアイコン</legend>
            <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-300">このブラウザのサイドバーに表示するアイコンを選べます。</p>
            <div className="flex flex-wrap gap-2">
                {icons.map(([id, label, symbol]) => (
                    <button type="button" key={id} aria-label={label} title={label} aria-pressed={selected[0] === id}
                        className="size-12 rounded-full border text-lg aria-pressed:border-brand-700 aria-pressed:ring-2 aria-pressed:ring-brand-600 dark:aria-pressed:border-brand-300"
                        onClick={() => setMessage(save(id) ? `${label}に変更しました。` : 'このブラウザには保存できませんでした。')}>
                        {symbol || initial}
                    </button>
                ))}
            </div>
            <p role="status" className="mt-2 text-sm empty:hidden">{message}</p>
        </fieldset>
    );
}
