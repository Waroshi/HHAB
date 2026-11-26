import AuthField from '@/Components/AuthField';
import AuthPhoneShell from '@/Components/AuthPhoneShell';
import { Link, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <AuthPhoneShell
            title="パスワードの再設定"
            instructions="新しいパスワードを入力してください。"
            footer={<Link href={route('login')} className="brand-link">ログインに戻る</Link>}
        >
            <form onSubmit={submit} className="space-y-4">
                <AuthField
                    name="email"
                    label="メールアドレス"
                    type="email"
                    autoComplete="username"
                    value={data.email}
                    onChange={(event) => setData('email', event.target.value)}
                    error={errors.email}
                />
                <AuthField
                    name="password"
                    label="新しいパスワード"
                    type="password"
                    autoComplete="new-password"
                    value={data.password}
                    onChange={(event) => setData('password', event.target.value)}
                    error={errors.password}
                    autoFocus
                />
                <AuthField
                    name="password_confirmation"
                    label="新しいパスワード（確認）"
                    type="password"
                    autoComplete="new-password"
                    value={data.password_confirmation}
                    onChange={(event) => setData('password_confirmation', event.target.value)}
                    error={errors.password_confirmation}
                />
                <button type="submit" disabled={processing} className="brand-action w-full">パスワードを更新</button>
            </form>
        </AuthPhoneShell>
    );
}
