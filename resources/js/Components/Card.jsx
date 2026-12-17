// as で指定された要素を使い、画面間で共通のカード外観を付ける。
// 呼び出し側の className は最後に足すため、画面固有の余白なども指定できる。
export default function Card({
    as: Element = 'div',
    children,
    className = '',
    ...props
}) {
    return (
        <Element
            className={`rounded-2xl border border-sand bg-white shadow-[0_4px_20px_rgba(44,52,38,0.05)] dark:border-neutral-700 dark:bg-neutral-900 dark:shadow-none ${className}`}
            {...props}
        >
            {children}
        </Element>
    );
}
