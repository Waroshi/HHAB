// Laravel は数値を文字列で渡すこともある。空欄や null は 0 円に変換しない。
export function hasNumber(value) {
    if (typeof value === 'number') return Number.isFinite(value);
    if (typeof value !== 'string' || value.trim() === '') return false;
    return Number.isFinite(Number(value));
}
