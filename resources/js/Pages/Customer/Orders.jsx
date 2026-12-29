import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

const PAYMENT_LABELS = {
    unpaid: 'Belum Dibayar',
    pending_verification: 'Menunggu Verifikasi',
    paid: 'Lunas',
    refunded: 'Dikembalikan',
    cancelled: 'Dibatalkan',
};

const ORDER_LABELS = {
    pending: 'Menunggu',
    processing: 'Sedang Diracik',
    ready: 'Siap Diambil',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
};

export default function Orders({ orders }) {
    return (
        <>
            <Head title="Pesanan Saya" />
            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
                        <Link
                            href="/menu"
                            aria-label="Kembali ke menu"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <div>
                            <h1 className="font-serif text-lg font-semibold text-[#2B1D16] sm:text-xl">
                                Riwayat Pesanan
                            </h1>
                            <p className="text-xs text-[#2B1D16]/65">
                                Daftar transaksi akun Anda
                            </p>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl p-4 sm:px-6 lg:px-8">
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
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {orders.map((order) => (
                                <Link
                                    key={order.id}
                                    href={`/orders/${order.id}`}
                                    className="block rounded-2xl border border-[#EAE3D9] bg-white p-4 hover:border-[#1B3B2B]/40"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-xs font-semibold text-[#2B1D16]">
                                            {order.order_number}
                                        </span>
                                        <ChevronRight className="h-4 w-4 text-[#2B1D16]/40" />
                                    </div>

                                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold">
                                        <span className="rounded-full bg-[#EFE6D8] px-2.5 py-0.5 text-[#2B1D16]">
                                            Bayar: {PAYMENT_LABELS[order.payment_status] ?? order.payment_status}
                                        </span>
                                        <span className="rounded-full bg-[#1B3B2B]/10 px-2.5 py-0.5 text-[#1B3B2B]">
                                            Order: {ORDER_LABELS[order.order_status] ?? order.order_status}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex items-center justify-between border-t border-[#EAE3D9] pt-2.5 text-xs">
                                        <span className="text-[#2B1D16]/65 tabular-nums">
                                            {order.items?.length ?? 0} item
                                        </span>
                                        <span className="font-bold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(order.total_amount)}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
