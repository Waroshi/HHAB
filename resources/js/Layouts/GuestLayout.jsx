import AuthPhoneShell from '@/Components/AuthPhoneShell';

export default function GuestLayout({ title, children }) {
    return <AuthPhoneShell title={title} homeLink>{children}</AuthPhoneShell>;
}
