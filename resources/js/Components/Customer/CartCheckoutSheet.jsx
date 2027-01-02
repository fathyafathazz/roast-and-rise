import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { PriceBreakdown, useQuote } from '../PriceBreakdown';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

function makeIdempotencyKey() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `rr-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CartCheckoutSheet({
    open,
    onClose,
    cart,
    onUpdateQty,
    onRemoveItem,
    onClearCart,
}) {
    const { auth, errors } = usePage().props;
    const [customerName, setCustomerName] = useState(auth?.user?.name ?? '');
    const [customerPhone, setCustomerPhone] = useState(auth?.user?.phone ?? '');
    const [orderType, setOrderType] = useState('takeaway');
    const [voucherCode, setVoucherCode] = useState('');
    const [pointsToRedeem, setPointsToRedeem] = useState(0);
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [idempotencyKey, setIdempotencyKey] = useState(() => makeIdempotencyKey());

    const subtotal = cart.reduce((sum, item) => sum + item.unit_total * item.quantity, 0);
    const { quote, pending, failed } = useQuote(subtotal, voucherCode, auth?.user ? Number(pointsToRedeem || 0) : 0);

    if (!open) {
        return null;
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        if (cart.length === 0 || submitting) {
            return;
        }

        setSubmitting(true);
        router.post(
            '/orders',
            {
                idempotency_key: idempotencyKey,
                customer_name: customerName,
                customer_phone: customerPhone,
                order_type: orderType,
                voucher_code: voucherCode.trim() || null,
                points_to_redeem: auth?.user ? Number(pointsToRedeem || 0) : 0,
                notes,
                items: cart.map((item) => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    notes: item.notes,
                    modifier_ids: item.modifier_ids,
                })),
            },
            {
                onSuccess: () => {
                    onClearCart();
                    setIdempotencyKey(makeIdempotencyKey());
                    onClose();
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#2B1D16]/55 sm:items-stretch sm:justify-end"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#EAE3D9] bg-[#FAF7F2] p-5 sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-3xl"
            >
                <div className="flex items-center justify-between border-b border-[#EAE3D9] pb-3">
                    <h3 className="font-serif text-xl font-semibold text-[#2B1D16]">
                        Keranjang Pesanan
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup keranjang"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#2B1D16]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {cart.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#2B1D16]/65">
                        Keranjang masih kosong. Pilih kopi atau pastry terlebih dahulu.
                    </p>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-4 space-y-5">
                        <div className="space-y-3">
                            {cart.map((item, idx) => (
                                <div
                                    key={item.key}
                                    className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-3.5"
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="font-serif text-base font-semibold text-[#2B1D16]">
                                            {item.product.name}
                                        </p>
                                        {item.modifiers?.length > 0 && (
                                            <p className="mt-0.5 text-xs text-[#2B1D16]/65">
                                                {item.modifiers.map((m) => m.name).join(', ')}
                                            </p>
                                        )}
                                        {item.notes && (
                                            <p className="mt-0.5 text-xs italic text-[#C47344]">
                                                &ldquo;{item.notes}&rdquo;
                                            </p>
                                        )}
                                        <p className="mt-1.5 text-xs font-bold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(item.unit_total * item.quantity)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE3D9] bg-[#FAF7F2] px-2 py-1 text-xs tabular-nums">
                                            <button
                                                type="button"
                                                onClick={() => onUpdateQty(idx, item.quantity - 1)}
                                                aria-label="Kurangi"
                                            >
                                                <Minus className="h-3 w-3" />
                                            </button>
                                            <span className="font-semibold">{item.quantity}</span>
                                            <button
                                                type="button"
                                                onClick={() => onUpdateQty(idx, item.quantity + 1)}
                                                aria-label="Tambah"
                                            >
                                                <Plus className="h-3 w-3" />
                                            </button>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onRemoveItem(idx)}
                                            aria-label="Hapus item"
                                            className="p-1 text-red-700"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-white p-4">
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { value: 'takeaway', label: 'Bawa Pulang' },
                                    { value: 'dine_in', label: 'Makan di Sini' },
                                    { value: 'delivery', label: 'Dijemput Kurir' },
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setOrderType(opt.value)}
                                        className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
                                            orderType === opt.value
                                                ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                                                : 'border-[#EAE3D9] bg-[#FAF7F2] text-[#2B1D16]'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>

                            {orderType === 'delivery' && (
                                <p role="status" className="rounded-xl bg-[#F1E4CF] px-3 py-2 text-xs">
                                    Pesan kurirmu setelah status Siap. Ongkir dibayar langsung ke aplikasi kurir.
                                </p>
                            )}

                            <div>
                                <label className="text-xs font-semibold text-[#2B1D16]/75">
                                    Nama Pemesan
                                </label>
                                <input
                                    type="text"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-[#2B1D16]/75">
                                    Nomor WhatsApp (opsional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="0812..."
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-[#2B1D16]/75">
                                    Kode Voucher (opsional)
                                </label>
                                <input
                                    type="text"
                                    placeholder="Misal: MORNING10"
                                    value={voucherCode}
                                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                    className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 font-mono text-sm uppercase"
                                />
                            </div>

                            {auth?.user && (
                                <div>
                                    <div className="flex items-center justify-between text-xs">
                                        <label className="font-semibold text-[#2B1D16]/75">
                                            Tukar Poin (1 poin = Rp 100)
                                        </label>
                                        <span className="font-semibold text-[#1B3B2B] tabular-nums">
                                            Saldo: {auth.user.points_balance ?? 0} poin
                                        </span>
                                    </div>
                                    <input
                                        type="number"
                                        min="0"
                                        max={auth.user.points_balance ?? 0}
                                        value={pointsToRedeem}
                                        onChange={(e) => setPointsToRedeem(Number(e.target.value))}
                                        className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-semibold text-[#2B1D16]/75">
                                    Catatan Pesanan (opsional)
                                </label>
                                <input
                                    type="text"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                />
                            </div>
                        </div>

                        {Object.keys(errors ?? {}).length > 0 && (
                            <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                                {Object.values(errors).map((err, i) => (
                                    <p key={i}>{err}</p>
                                ))}
                            </div>
                        )}

                        <div className="space-y-3 rounded-2xl border border-[#EAE3D9] bg-white p-4">
                            <PriceBreakdown data={quote} />
                            {pending && <p className="text-xs text-[#2B1D16]/60">Menghitung potongan…</p>}
                            {quote.voucher_error && <p role="alert" className="text-xs font-medium text-red-700">{quote.voucher_error}</p>}
                            {failed && <p className="text-xs text-red-700">Potongan belum bisa dihitung. Cek lagi totalnya setelah pesanan dibuat.</p>}
                        </div>
                        <button
                            type="submit"
                            disabled={submitting || pending || Boolean(quote.voucher_error)}
                            className="w-full rounded-full bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2B1D16] disabled:opacity-60"
                        >
                            {submitting ? 'Memproses...' : 'Buat Pesanan'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
