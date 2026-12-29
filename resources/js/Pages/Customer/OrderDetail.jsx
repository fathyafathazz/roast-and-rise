import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function OrderDetail({ order }) {
    return (
        <>
            <Head title={`Pesanan ${order.order_number}`} />
            <div className="min-h-screen bg-[#EFE6D8]/50">
                <div className="mx-auto min-h-screen max-w-lg border-x border-[#EAE3D9] bg-[#FAF7F2]">
                    <header className="flex items-center gap-3 border-b border-[#EAE3D9] px-4 py-4">
                        <Link
                            href="/orders"
                            aria-label="Kembali ke riwayat pesanan"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE3D9] bg-white"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <div>
                            <h1 className="font-serif text-lg font-semibold text-[#2B1D16]">
                                Detail Pesanan
                            </h1>
                            <p className="font-mono text-xs text-[#2B1D16]/65">{order.order_number}</p>
                        </div>
                    </header>

                    <main className="space-y-4 p-4">
                        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-4 text-xs">
                            <div>
                                <p className="text-[#2B1D16]/60">Status Pembayaran</p>
                                <p className="mt-1 font-semibold uppercase text-[#C47344]">
                                    {order.payment_status}
                                </p>
                            </div>
                            <div>
                                <p className="text-[#2B1D16]/60">Status Pesanan</p>
                                <p className="mt-1 font-semibold uppercase text-[#1B3B2B]">
                                    {order.order_status}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-white p-4">
                            <h2 className="font-serif text-base font-semibold text-[#2B1D16]">
                                Rincian Item
                            </h2>
                            {order.items?.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-start justify-between gap-3 border-t border-[#EAE3D9] pt-3 text-xs"
                                >
                                    <div>
                                        <p className="font-semibold text-[#2B1D16]">
                                            {item.quantity}x {item.product_name}
                                        </p>
                                        {item.modifiers?.length > 0 && (
                                            <p className="mt-0.5 text-[#2B1D16]/65">
                                                {item.modifiers.map((m) => m.modifier_name).join(', ')}
                                            </p>
                                        )}
                                        {item.notes && (
                                            <p className="mt-0.5 italic text-[#C47344]">
                                                &ldquo;{item.notes}&rdquo;
                                            </p>
                                        )}
                                    </div>
                                    <span className="font-semibold text-[#1B3B2B] tabular-nums">
                                        {formatRupiah(item.line_total)}
                                    </span>
                                </div>
                            ))}

                            <div className="flex items-center justify-between border-t border-[#EAE3D9] pt-3">
                                <span className="text-sm font-semibold">Total</span>
                                <span className="text-base font-bold text-[#1B3B2B] tabular-nums">
                                    {formatRupiah(order.total_amount)}
                                </span>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
