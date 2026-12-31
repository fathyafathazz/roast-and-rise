import { LogoutDialog } from "./LogoutDialog";
import { useEffect, useRef, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { LogOut, Menu as MenuIcon, ReceiptText, User } from "lucide-react";

export function ProfileMenu({ icon = "user", showName = true }) {
    const { auth } = usePage().props;
    const Icon = icon === "menu" ? MenuIcon : User;
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const logoutRef = useRef(null);

    // Tutup saat klik di luar atau tekan Escape
    useEffect(() => {
        if (!open) return undefined;
        const close = (e) => {
            if (
                e.type === "keydown"
                    ? e.key === "Escape"
                    : !ref.current?.contains(e.target)
            )
                setOpen(false);
        };
        document.addEventListener("pointerdown", close);
        document.addEventListener("keydown", close);
        return () => {
            document.removeEventListener("pointerdown", close);
            document.removeEventListener("keydown", close);
        };
    }, [open]);

    if (!auth?.user) return null;

    const home =
        auth.user.role === "admin"
            ? { href: "/admin", label: "Panel Admin" }
            : auth.user.role === "kasir"
              ? { href: "/pos", label: "POS Kasir" }
              : { href: "/orders", label: "Pesanan Saya" };
    const itemClass =
        "flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium hover:bg-[#EFE6D8]";

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-label="Menu akun"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EAE3D9] bg-white text-[#2B1D16] hover:bg-[#EFE6D8]"
            >
                <Icon className="h-4 w-4" />
            </button>
            {open && (
                <div className="absolute top-full right-0 z-50 mt-2 w-56 rounded-2xl border border-[#EAE3D9] bg-white p-2 text-left text-[#2B1D16] shadow-xl">
                    {showName && (
                        <p className="truncate border-b border-[#EAE3D9] px-3 pt-1 pb-2 text-xs text-[#2B1D16]/70">
                            Halo, {auth.user.name}
                        </p>
                    )}
                    <Link href={home.href} className={`${itemClass} mt-1`}>
                        <ReceiptText className="h-4 w-4" /> {home.label}
                    </Link>
                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false);
                            logoutRef.current.showModal();
                        }}
                        className={`${itemClass} text-[#8F3F22]`}
                    >
                        <LogOut className="h-4 w-4" /> Keluar
                    </button>
                </div>
            )}
             <LogoutDialog ref={logoutRef} />
        </div>
    );
}
