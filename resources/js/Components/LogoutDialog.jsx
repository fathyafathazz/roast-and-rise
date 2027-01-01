import { forwardRef } from 'react';
import { router } from '@inertiajs/react';

export const LogoutDialog = forwardRef(function LogoutDialog({ message = 'Kamu perlu masuk lagi untuk melanjutkan.' }, ref) {
    return (
        <dialog ref={ref} className="m-auto w-[calc(100%-2rem)] max-w-xs rounded-3xl bg-white p-5 text-center text-[#2B1D16] backdrop:bg-[#2B1D16]/55">
            <h2 className="font-serif text-lg font-semibold">Keluar dari akun?</h2>
            <p className="mt-1 text-sm text-[#2B1D16]/70">{message}</p>
            <form method="dialog" className="mt-4 grid grid-cols-2 gap-2">
                <button className="min-h-11 rounded-full border border-[#EAE3D9] text-sm font-semibold">Batal</button>
                <button type="button" onClick={() => router.post('/logout')} className="min-h-11 rounded-full bg-[#8F3F22] text-sm font-semibold text-white">
                    Ya, keluar
                </button>
            </form>
        </dialog>
    );
});
