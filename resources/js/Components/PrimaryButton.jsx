export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={`brand-action ${className}`}
            disabled={disabled}
        >
            {children}
        </button>
    );
}
