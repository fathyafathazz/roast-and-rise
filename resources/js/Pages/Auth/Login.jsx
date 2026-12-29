import { Head, router, useForm } from '@inertiajs/react';

export default function Login({ demoMode }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    const handleDemoLogin = (role) => {
        router.post('/auth/demo', { role });
    };

    return (
        <>
            <Head title="Masuk" />
            <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-12 text-[#2B1D16]">
                <div className="w-full max-w-md rounded-3xl border border-[#EAE3D9] bg-white p-8">
                    <p className="font-serif text-2xl font-bold tracking-tight">
                        ROAST <span className="text-[#C47344]">&amp;</span> RISE
                    </p>
                    <p className="mt-1 text-sm text-[#2B1D16]/70">
                        Masuk ke akun pelanggan atau staf kedai.
                    </p>

                    <form onSubmit={submit} className="mt-6 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B1D16]/70">
                                Email
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                                required
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-red-700">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B1D16]/70">
                                Kata Sandi
                            </label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:border-[#1B3B2B] focus:outline-none"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-full bg-[#1B3B2B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2B1D16] disabled:opacity-60"
                        >
                            Masuk
                        </button>
                    </form>

                    <div className="mt-5 border-t border-[#EAE3D9] pt-5">
                        <a
                            href="/auth/google/redirect"
                            className="flex w-full items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] px-5 py-2.5 text-sm font-semibold text-[#2B1D16] transition-colors hover:bg-[#EFE6D8]"
                        >
                            Masuk dengan Google (Pelanggan)
                        </a>
                    </div>

                    {demoMode && (
                        <div className="mt-5 rounded-2xl border border-[#EAE3D9] bg-[#EFE6D8]/60 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#C47344]">
                                Quick Demo Login
                            </p>
                            <div className="mt-3 grid grid-cols-3 gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleDemoLogin('user')}
                                    className="rounded-xl border border-[#EAE3D9] bg-white px-2 py-2 text-xs font-semibold hover:bg-[#FAF7F2]"
                                >
                                    Pelanggan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDemoLogin('kasir')}
                                    className="rounded-xl border border-[#EAE3D9] bg-white px-2 py-2 text-xs font-semibold hover:bg-[#FAF7F2]"
                                >
                                    Kasir
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDemoLogin('admin')}
                                    className="rounded-xl border border-[#EAE3D9] bg-white px-2 py-2 text-xs font-semibold hover:bg-[#FAF7F2]"
                                >
                                    Admin
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
