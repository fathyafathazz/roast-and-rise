import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Check, CheckCircle2, Clock, Coffee, PackageCheck, ReceiptText, Star, Truck } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

const DELIVERY_STEPS = [
    { value: 'pending', label: 'Menunggu' },
    { value: 'preparing', label: 'Diracik' },
    { value: 'out_for_delivery', label: 'Diantar Kurir' },
    { value: 'completed', label: 'Selesai' },
];

const PAYMENT_LABELS = {
    unpaid: 'Belum Dibayar',
    pending_verification: 'Menunggu Verifikasi',
    paid: 'Lunas',
    refunded: 'Dikembalikan',
    cancelled: 'Dibatalkan',
};

const ORDER_STEPS = [
    { value: 'pending', label: 'Menunggu', icon: ReceiptText },
    { value: 'processing', label: 'Diracik', icon: Coffee },
    { value: 'ready', label: 'Siap', icon: PackageCheck },
    { value: 'completed', label: 'Selesai', icon: Check },
];

export default function OrderDetail({ order, paymentDriver, demoMode }) {
    const { auth, flash } = usePage().props;
    const isStaff = auth?.user?.role === 'admin' || auth?.user?.role === 'kasir';

    const proofForm = useForm({
        proof_note: order.payment_proof_note ?? '',
        proof_file: null,
    });

    const reviewForm = useForm({
        rating: order.review?.rating ?? 5,
        quote: order.review?.quote ?? '',
    });

    const submitProof = (e) => {
        e.preventDefault();
        proofForm.post(`/orders/${order.id}/proof`, {
            forceFormData: true,
        });
    };

    const switchMethod = (paymentMethod) => {
        router.post(`/orders/${order.id}/pay`, { payment_method: paymentMethod });
    };

    const stepIndex = ORDER_STEPS.findIndex((step) => step.value === order.order_status);

    return (
        <>
            <Head title={`Pesanan ${order.order_number}`} />
            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
                        <Link
                            href="/orders"
                            aria-label="Kembali ke riwayat pesanan"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <div>
                            <h1 className="font-serif text-lg font-semibold text-[#2B1D16] sm:text-xl">
                                Detail Pesanan
                            </h1>
                            <p className="font-mono text-xs text-[#2B1D16]/65">{order.order_number}</p>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl p-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-3xl border border-[#1B3B2B]/20 bg-[#1B3B2B]/10 px-4 py-3 text-xs font-medium text-[#1B3B2B]">
                            {flash.success}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-6">

                        <div className="rounded-3xl bg-[#1B3B2B] p-5 text-[#FAF7F2]">
                            <p className="text-xs text-[#EFE6D8]/80">Status Pembayaran</p>
                            <p className="mt-1 font-serif text-xl font-semibold text-[#FFD98A]">
                                {PAYMENT_LABELS[order.payment_status] ?? order.payment_status}
                            </p>
                            {order.order_status === 'cancelled' ? (
                                <p className="mt-4 text-sm font-semibold">Pesanan dibatalkan.</p>
                            ) : (
                                <ol className="mt-5 grid grid-cols-4 text-center text-[11px] font-semibold">
                                    {ORDER_STEPS.map((step, i) => {
                                        const Icon = step.icon;
                                        const reached = i <= stepIndex;
                                        return (
                                            <li key={step.value} aria-current={i === stepIndex ? 'step' : undefined} className="relative flex flex-col items-center gap-1.5">
                                                {i > 0 && (
                                                    <span className={`absolute top-5 right-1/2 h-0.5 w-full ${reached ? 'bg-[#FFD98A]' : 'bg-[#FAF7F2]/20'}`} />
                                                )}
                                                <span className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full ${reached ? 'bg-[#FFD98A] text-[#2B1D16]' : 'bg-[#2F4C3D]'}`}>
                                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                                </span>
                                                <span className={reached ? '' : 'text-[#EFE6D8]/70'}>{step.label}</span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}
                        </div>

                        {order.order_type === 'delivery' && order.delivery_status && (
                            <div className="rounded-3xl border border-[#EAE3D9] bg-white p-4">
                                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B3B2B]">
                                    <Truck className="h-4 w-4" />
                                    Status Delivery Mandiri: <span className="uppercase">{order.delivery_status}</span>
                                </div>
                                <div className="mt-3 grid grid-cols-4 gap-1.5 text-center text-[10px] font-semibold">
                                    {DELIVERY_STEPS.map((step) => (
                                        <div
                                            key={step.value}
                                            className={`rounded-lg px-1.5 py-2 ${
                                                order.delivery_status === step.value
                                                    ? 'bg-[#1B3B2B] text-white'
                                                    : 'bg-[#FAF7F2] text-[#2B1D16]/65'
                                            }`}
                                        >
                                            {step.label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {order.payment_status !== 'paid' && order.payment_status !== 'cancelled' && (
                            <div className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-4">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-semibold text-[#2B1D16]">
                                        Pembayaran ({paymentDriver === 'sandbox' ? 'DOKU Sandbox' : 'Manual'})
                                    </span>
                                    {order.expires_at && (
                                        <span className="inline-flex items-center gap-1 text-[#C47344] tabular-nums">
                                            <Clock className="h-3.5 w-3.5" />
                                            Batas: {new Date(order.expires_at).toLocaleTimeString('id-ID')}
                                        </span>
                                    )}
                                </div>

                                {paymentDriver === 'sandbox' && order.payment_url ? (
                                    <div className="rounded-xl bg-[#FAF7F2] p-3 text-xs">
                                        <p className="text-[#2B1D16]/75">
                                            Ref: <span className="font-mono font-semibold">{order.payment_reference}</span>
                                        </p>
                                        <a
                                            href={order.payment_url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-2 inline-block rounded-full bg-[#1B3B2B] px-4 py-2 font-semibold text-white"
                                        >
                                            Buka Checkout DOKU Sandbox
                                        </a>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex gap-2 text-xs">
                                            <button
                                                type="button"
                                                onClick={() => switchMethod('qris_manual')}
                                                className={`rounded-full px-3 py-1.5 font-semibold ${
                                                    order.payment_method === 'qris_manual'
                                                        ? 'bg-[#1B3B2B] text-white'
                                                        : 'border border-[#EAE3D9] bg-[#FAF7F2]'
                                                }`}
                                            >
                                                QRIS Statis
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => switchMethod('transfer_manual')}
                                                className={`rounded-full px-3 py-1.5 font-semibold ${
                                                    order.payment_method === 'transfer_manual'
                                                        ? 'bg-[#1B3B2B] text-white'
                                                        : 'border border-[#EAE3D9] bg-[#FAF7F2]'
                                                }`}
                                            >
                                                Transfer Bank
                                            </button>
                                        </div>

                                        <form onSubmit={submitProof} className="space-y-2.5 pt-1">
                                            <input
                                                type="text"
                                                placeholder="Catatan bukti bayar (misal: BCA a.n. Nadia)"
                                                value={proofForm.data.proof_note}
                                                onChange={(e) => proofForm.setData('proof_note', e.target.value)}
                                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-xs"
                                            />
                                            {!demoMode && (
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) =>
                                                        proofForm.setData('proof_file', e.target.files?.[0] ?? null)
                                                    }
                                                    className="block w-full text-xs"
                                                />
                                            )}
                                            <button
                                                type="submit"
                                                disabled={proofForm.processing}
                                                className="w-full rounded-full bg-[#C47344] px-4 py-2 text-xs font-semibold text-white"
                                            >
                                                Kirim Konfirmasi Pembayaran
                                            </button>
                                        </form>
                                    </>
                                )}
                            </div>
                        )}

                        {isStaff && (
                            <div className="space-y-2 rounded-3xl border border-[#1B3B2B]/30 bg-[#1B3B2B]/5 p-4">
                                <p className="text-xs font-semibold text-[#1B3B2B]">Kontrol Staf (Admin/Kasir)</p>
                                <div className="flex flex-wrap gap-2">
                                    {order.payment_status !== 'paid' && (
                                        <button
                                            type="button"
                                            onClick={() => router.patch(`/staff/orders/${order.id}/verify-payment`)}
                                            className="inline-flex items-center gap-1 rounded-full bg-[#1B3B2B] px-3 py-1.5 text-xs font-semibold text-white"
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Verifikasi Lunas
                                        </button>
                                    )}
                                    {order.order_type === 'delivery' &&
                                        ['preparing', 'out_for_delivery', 'completed', 'cancelled'].map((status) => (
                                            <button
                                                key={status}
                                                type="button"
                                                onClick={() =>
                                                    router.patch(`/staff/orders/${order.id}/delivery-status`, {
                                                        delivery_status: status,
                                                    })
                                                }
                                                className="rounded-full border border-[#EAE3D9] bg-white px-3 py-1.5 text-xs font-semibold"
                                            >
                                                {status}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        )}

                        </div>

                        <div className="lg:col-span-6">
                            <div className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-4">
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

                            {order.order_status === 'completed' && auth?.user?.id === order.user_id && (
                                <div className="mt-4 rounded-3xl border border-[#EAE3D9] bg-white p-4">
                                    <h2 className="flex items-center gap-1.5 font-serif text-base font-semibold text-[#2B1D16]">
                                        <Star className="h-4 w-4 fill-[#C47344] text-[#C47344]" />
                                        {order.review ? 'Ulasan Anda' : 'Beri Ulasan Pesanan'}
                                    </h2>
                                    {order.review ? (
                                        <div className="mt-2 text-xs text-[#2B1D16]/75">
                                            <p className="font-semibold">Rating: {order.review.rating}/5</p>
                                            <p className="mt-1">&ldquo;{order.review.quote}&rdquo;</p>
                                            <p className="mt-1 text-[11px] text-[#C47344]">
                                                {order.review.is_approved
                                                    ? 'Sudah dikurasi untuk Landing Page.'
                                                    : 'Menunggu kurasi admin.'}
                                            </p>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                reviewForm.post(`/orders/${order.id}/review`);
                                            }}
                                            className="mt-3 space-y-2.5"
                                        >
                                            <select
                                                value={reviewForm.data.rating}
                                                onChange={(e) => reviewForm.setData('rating', Number(e.target.value))}
                                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-xs"
                                            >
                                                {[5, 4, 3, 2, 1].map((n) => (
                                                    <option key={n} value={n}>
                                                        {n} Bintang
                                                    </option>
                                                ))}
                                            </select>
                                            <textarea
                                                rows={3}
                                                placeholder="Bagikan pengalaman kopi atau pastry Anda..."
                                                value={reviewForm.data.quote}
                                                onChange={(e) => reviewForm.setData('quote', e.target.value)}
                                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-xs"
                                                required
                                            />
                                            <button
                                                type="submit"
                                                disabled={reviewForm.processing}
                                                className="w-full rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white"
                                            >
                                                Kirim Ulasan
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
