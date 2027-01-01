import { GoogleButton } from '../../Components/GoogleButton';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { AuthCard, authButton, authInput } from '../../Components/AuthCard';

const secondaryButton =
    'flex min-h-11 items-center justify-center rounded-full border border-[#EAE3D9] bg-white px-3 text-sm font-semibold hover:bg-[#EFE6D8]';

export default function Login({ demoMode }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });

    return (
        <>
            <Head title="Masuk" />
            <AuthCard title="Selamat datang" image="/images/assets/login.webp">
                <p className="mt-1 text-sm text-[#2B1D16]/70">Masuk ke akun pelanggan atau staf kedai.</p>
                {flash?.success && (
                    <p role="status" className="mt-4 rounded-2xl bg-[#E3EADB] px-4 py-3 text-sm text-[#1B3B2B]">{flash.success}</p>
                )}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        post('/login');
                    }}
                    className="mt-5 space-y-4"
                >
                    <label className="block text-sm font-semibold">
                        Email
                        <input type="email" autoComplete="email" className={authInput} value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                        {errors.email && <span role="alert" className="mt-1 block text-xs text-red-700">{errors.email}</span>}
                    </label>
                    <label className="block text-sm font-semibold">
                        Kata sandi
                        <input type="password" autoComplete="current-password" className={authInput} value={data.password} onChange={(e) => setData('password', e.target.value)} required />
                    </label>
                    <Link href="/forgot-password" className="block text-right text-sm font-semibold text-[#8F3F22] underline">
                        Lupa kata sandi?
                    </Link>
                    <button type="submit" disabled={processing} className={authButton}>
                        {processing ? 'Memproses…' : 'Masuk'}
                    </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs text-[#2B1D16]/50">
                    <span className="h-px flex-1 bg-[#EAE3D9]" /> atau <span className="h-px flex-1 bg-[#EAE3D9]" />
                </div>
                <GoogleButton label="Masuk dengan Google" />
                <p className="mt-5 text-center text-sm">
                    Belum punya akun? <Link href="/register" className="font-semibold underline">Daftar</Link>
                </p>

                {demoMode && (
                    <div className="mt-5 grid grid-cols-3 gap-2">
                        <p className="col-span-3 text-center text-xs text-[#2B1D16]/60">Coba demo sebagai</p>
                        {[['user', 'Pelanggan'], ['kasir', 'Kasir'], ['admin', 'Admin']].map(([role, label]) => (
                            <button key={role} type="button" onClick={() => router.post('/auth/demo', { role })} className={secondaryButton}>
                                {label}
                            </button>
                        ))}
                    </div>
                )}
            </AuthCard>
        </>
    );
}