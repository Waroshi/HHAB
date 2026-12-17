import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ProfileIcon from '@/Components/ProfileIcon';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-xl font-semibold leading-tight text-gray-800 dark:text-neutral-50">
                    プロフィール
                </h1>
            }
        >
            <Head title="プロフィール" />

            <div className="py-6">
                <div className="mx-auto max-w-2xl space-y-6 px-4 sm:px-6">
                    <div className="bg-white p-4 shadow dark:bg-neutral-900 dark:ring-1 dark:ring-white/10 sm:rounded-lg sm:p-8">
                        <ProfileIcon editable />
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <details className="rounded-lg bg-white p-4 shadow dark:bg-neutral-900 sm:p-6">
                        <summary className="cursor-pointer py-2 font-medium">セキュリティと退会</summary>
                        <UpdatePasswordForm className="mt-4 max-w-xl" />
                        <DeleteUserForm className="mt-8 max-w-xl border-t pt-6" />
                    </details>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
