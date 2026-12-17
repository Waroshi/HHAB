import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

export const CATEGORY_OPTIONS = ['食費', '日用品', '交通費', '娯楽', 'その他'];
const changed = 'hhab-preference-change';

function subscribe(listener) {
    window.addEventListener('storage', listener);
    window.addEventListener(changed, listener);
    return () => {
        window.removeEventListener('storage', listener);
        window.removeEventListener(changed, listener);
    };
}

// DBに項目がない表示設定だけを、ブラウザ内でアカウントごとに保存する。
export function useBrowserPreference(setting) {
    const userId = usePage().props.auth?.user?.id ?? 'guest';
    const key = `hhab:${userId}:${setting}`;
    function read() {
        try {
            return window.localStorage.getItem(key) ?? '';
        } catch {
            return '';
        }
    }
    const value = useSyncExternalStore(subscribe, read, () => '');
    function save(nextValue) {
        try {
            window.localStorage.setItem(key, nextValue);
            window.dispatchEvent(new Event(changed));
            return true;
        } catch {
            return false;
        }
    }
    return [value, save];
}

export function useCategoryNames() {
    const [raw, save] = useBrowserPreference('category-names');
    let customNames;
    try {
        customNames = raw ? JSON.parse(raw) : {};
    } catch {
        customNames = {};
    }
    const names = Object.create(null);
    for (const original of CATEGORY_OPTIONS) {
        const name = customNames?.[original];
        names[original] = typeof name === 'string' && name.trim() ? name.trim() : original;
    }
    return { names, saveNames: (next) => save(JSON.stringify(next)) };
}
