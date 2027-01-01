import { Link } from '@inertiajs/react';

export const authInput =
    'mt-1.5 min-h-11 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3.5 text-base font-normal focus:border-[#1B3B2B] focus:outline-2 focus:outline-[#1B3B2B]/20';
export const authButton =
    'min-h-12 w-full rounded-full bg-[#1B3B2B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2B1D16] disabled:opacity-60';

export function AuthCard({ title, image, children }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-8 text-[#2B1D16]">
            <div
                className={`w-full max-w-md overflow-hidden rounded-3xl border border-[#EAE3D9] bg-white shadow-sm ${
                    image ? 'min-[670px]:grid min-[670px]:max-w-4xl min-[670px]:grid-cols-2' : ''
                }`}
            >
                {image && (
                    <div className="relative hidden bg-[#F1E4CF] min-[670px]:block">
                        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    </div>
                )}
                <div className="flex flex-col justify-center p-7 sm:p-10">
                    <Link href="/" className="flex items-center gap-3 self-start">
                        <img src="/images/assets/web_icon_bg.png" alt="" className="h-11 w-11 rounded-full" />
                        <span className="font-serif text-xl font-bold tracking-tight">
                            ROAST <span className="text-[#C47344]">&amp;</span> RISE
                        </span>
                    </Link>
                    <h1 className="mt-6 font-serif text-2xl font-semibold">{title}</h1>
                    {children}
                </div>
            </div>
        </div>
    );
}