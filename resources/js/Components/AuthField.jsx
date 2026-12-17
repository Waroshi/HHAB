import InputError from '@/Components/InputError';

export default function AuthField({ name, label, error, help, ...inputProps }) {
    const errorId = `${name}-error`;
    return (
        <div>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2">
                <label htmlFor={name} className="text-sm font-bold">{label}</label>
                {help}
            </div>
            <input
                {...inputProps}
                id={name}
                name={name}
                required
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className="brand-field w-full"
            />
            <InputError id={errorId} message={error} className="mt-1" />
        </div>
    );
}
