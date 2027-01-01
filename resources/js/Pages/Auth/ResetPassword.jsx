import { Head, Link, useForm } from '@inertiajs/react';
import { AuthCard, authButton, authInput } from '../../Components/AuthCard';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors } = useForm({ token, email, password: '', password_confirmation: '' });

    const field = (key, label, type, autoComplete) => (
        <label className="block text-sm font-semibold">
            {label}
            <input type={type} autoComplete={autoComplete} className={authInput} value={data[key]} onChange={(e) => setData(key, e.target.value)} required />
            {errors[key] && <span role="alert" className="mt-1 block text-xs text-red-700">{errors[key]}</span>}
        </label>
    );

    return (
        <>
            <Head title="Kata sandi baru" />
            <AuthCard title="Buat kata sandi baru">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        post('/reset-password');
                    }}
                    className="mt-5 space-y-4"
                >
                    {field('email', 'Email', 'email', 'email')}
                    {field('password', 'Kata sandi baru (min. 8 karakter)', 'password', 'new-password')}
                    {field('password_confirmation', 'Ulangi kata sandi', 'password', 'new-password')}
                    <button type="submit" disabled={processing} className={authButton}>{processing ? 'Menyimpan…' : 'Simpan kata sandi'}</button>
                </form>
                <Link href="/forgot-password" className="mt-5 block text-center text-sm font-semibold underline">Minta tautan baru</Link>
            </AuthCard>
        </>
    );
}
