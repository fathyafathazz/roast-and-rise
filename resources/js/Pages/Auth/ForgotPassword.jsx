import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { AuthCard, authButton, authInput } from '../../Components/AuthCard';

export default function ForgotPassword() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    return (
        <>
            <Head title="Lupa kata sandi" />
            <AuthCard title="Lupa kata sandi?">
                <p className="mt-1 text-sm text-[#2B1D16]/70">Isi email akunmu, kami kirim tautan untuk membuat yang baru. Akun kasir diatur ulang oleh admin.</p>
                {flash?.success && <p role="status" className="mt-4 rounded-2xl bg-[#E3EADB] px-4 py-3 text-sm text-[#1B3B2B]">{flash.success}</p>}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        post('/forgot-password');
                    }}
                    className="mt-5 space-y-4"
                >
                    <label className="block text-sm font-semibold">
                        Email
                        <input type="email" autoComplete="email" className={authInput} value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                        {errors.email && <span role="alert" className="mt-1 block text-xs text-red-700">{errors.email}</span>}
                    </label>
                    <button type="submit" disabled={processing} className={authButton}>{processing ? 'Mengirim…' : 'Kirim tautan'}</button>
                </form>
                <Link href="/login" className="mt-5 block text-center text-sm font-semibold underline">Kembali ke halaman masuk</Link>
            </AuthCard>
        </>
    );
}
