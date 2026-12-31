import { useRef, useState } from 'react';
import { LogoutDialog } from '../../Components/LogoutDialog';
import { BrandLogo } from "../../Components/BrandLogo";
import { Head, Link } from "@inertiajs/react";
import { ArrowLeft, ChevronRight, Coffee, LogOut } from "lucide-react";
import { NotificationBell } from "../../Components/NotificationBell";

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

const PAYMENT_LABELS = {
    unpaid: "Belum Dibayar",
    pending_verification: "Menunggu Verifikasi",
    paid: "Lunas",
    refunded: "Dikembalikan",
    cancelled: "Dibatalkan",
};

const ORDER_LABELS = {
    pending: "Menunggu",
    processing: "Sedang Diracik",
    ready: "Siap Diambil",
    completed: "Selesai",
    cancelled: "Dibatalkan",
};

const STATUS_STYLES = {
    pending: "bg-[#F8E1D0] text-[#8F3F22]",
    processing: "bg-[#F1E4CF] text-[#6B4A12]",
    ready: "bg-[#1B3B2B] text-white",
    completed: "bg-[#E3EADB] text-[#1B3B2B]",
    cancelled: "bg-[#EAE3D9] text-[#2B1D16]",
};

const isDone = (order) =>
    ["completed", "cancelled"].includes(order.order_status);

// Foto item pertama, plus penanda kalau item pesanannya lebih dari satu
function OrderThumb({ items = [] }) {
    const image = items[0]?.product?.image;

    return (
        <span className="relative inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#F1E4CF]">
            {image ? (
                <img
                    src={image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full rounded-2xl object-cover mix-blend-multiply"
                />
            ) : (
                <Coffee className="h-5 w-5" aria-hidden="true" />
            )}
            {items.length > 1 && (
                <span className="absolute -right-1.5 -bottom-1.5 rounded-full bg-[#C47344] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    +{items.length - 1}
                </span>
            )}
        </span>
    );
}

export default function Orders({ orders }) {
    // Buka tab Berlangsung hanya kalau memang ada pesanan yang belum selesai
    const [tab, setTab] = useState(() =>
        orders.some((o) => !isDone(o)) ? "active" : "done",
    );
    const logoutRef = useRef(null);
    const tabs = [
        {
            key: "active",
            label: "Berlangsung",
            items: orders.filter((o) => !isDone(o)),
        },
        { key: "done", label: "Selesai", items: orders.filter(isDone) },
    ];
    const visible = tabs.find((t) => t.key === tab).items;
    return (
        <>
            <Head title="Pesanan Saya" />
            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
                        <Link
                            href="/menu"
                            aria-label="Kembali ke menu"
                           className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] sm:inline-flex"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <BrandLogo href="/menu" />
                        <div>
                            <h1 className="font-serif text-lg font-semibold text-[#2B1D16] sm:text-xl">
                                Riwayat Pesanan
                            </h1>
                            <p className="text-xs text-[#2B1D16]/65">
                                Daftar transaksi akun Anda
                            </p>
                        </div>
                        <div className="ml-auto flex items-center gap-2">
                            <NotificationBell />
                            <button
                                type="button"
                                onClick={() => logoutRef.current.showModal()}
                                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#EAE3D9] bg-white px-4 text-xs font-semibold text-[#8F3F22] hover:bg-[#EFE6D8]"
                            >
                                <LogOut
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span className="sr-only sm:not-sr-only">
                                    Keluar
                                </span>
                            </button>
                        </div>
                    </div>
                </header>
                <LogoutDialog ref={logoutRef} />

                <main className="mx-auto max-w-7xl p-4 sm:px-6 lg:px-8">
                    {orders.length === 0 ? (
                        <div className="rounded-2xl border border-[#EAE3D9] bg-white p-8 text-center">
                            <p className="text-sm text-[#2B1D16]/70">
                                Belum ada pesanan yang tercatat.
                            </p>
                            <Link
                                href="/menu"
                                className="mt-4 inline-block rounded-full bg-[#1B3B2B] px-5 py-2 text-xs font-semibold text-white"
                            >
                                Pesan Sekarang
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div className="mb-5 flex gap-2">
                                {tabs.map((t) => (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => setTab(t.key)}
                                        aria-pressed={tab === t.key}
                                        className={`min-h-11 rounded-full px-5 text-sm font-semibold ${
                                            tab === t.key
                                                ? "bg-[#1B3B2B] text-white"
                                                : "border border-[#EAE3D9] bg-white"
                                        }`}
                                    >
                                        {t.label} ({t.items.length})
                                    </button>
                                ))}
                            </div>
                            {visible.length === 0 && (
                                <p className="py-6 text-sm text-[#2B1D16]/70">
                                    {tab === "active"
                                        ? "Tidak ada pesanan yang sedang berlangsung."
                                        : "Belum ada pesanan yang selesai."}
                                </p>
                            )}
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-4">
                                {visible.map((order) => (
                                    <Link
                                        key={order.id}
                                        href={`/orders/${order.id}`}
                                        className="flex items-center gap-4 rounded-3xl border border-[#EAE3D9] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                                    >
                                        <OrderThumb items={order.items} />
                                        <span className="min-w-0 flex-1">
                                            <span
                                                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_STYLES[order.order_status] ?? "bg-[#EAE3D9]"}`}
                                            >
                                                {ORDER_LABELS[
                                                    order.order_status
                                                ] ?? order.order_status}
                                            </span>
                                            <span className="mt-1 block truncate font-mono text-xs font-semibold">
                                                {order.order_number}
                                            </span>
                                            <span className="block text-xs text-[#2B1D16]/65">
                                                {new Date(
                                                    order.created_at,
                                                ).toLocaleString("id-ID", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}
                                            </span>
                                            <span className="block text-xs text-[#2B1D16]/65">
                                                {order.items?.length ?? 0} item
                                                ·{" "}
                                                {PAYMENT_LABELS[
                                                    order.payment_status
                                                ] ?? order.payment_status}
                                            </span>
                                        </span>
                                        <span className="text-sm font-bold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(order.total_amount)}
                                        </span>
                                        <ChevronRight className="h-4 w-4 shrink-0 text-[#2B1D16]/40" />
                                    </Link>
                                ))}
                            </div>
                            <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-[#C47344]/50 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
                                <p className="font-serif text-lg font-semibold">
                                    Mau ngopi lagi?
                                </p>
                                <Link
                                    href="/menu"
                                    className="inline-flex min-h-11 items-center rounded-full bg-[#1B3B2B] px-6 text-sm font-semibold text-white"
                                >
                                    Pesan lagi
                                </Link>
                            </div>
                        </>
                    )}
                </main>
            </div>
        </>
    );
}
