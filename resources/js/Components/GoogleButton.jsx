export function GoogleButton({ label }) {
    return (
        <a
            href="/auth/google/redirect"
            className="flex min-h-12 items-center justify-center gap-3 rounded-full border border-[#EAE3D9] bg-white px-4 text-sm font-semibold hover:bg-[#FAF7F2]"
        >
            <img src="/images/assets/google.svg" alt="" className="h-5 w-5" />
            {label}
        </a>
    );
}