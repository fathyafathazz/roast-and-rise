import { useMemo, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { CheckCircle2, LogOut, Minus, Plus, Trash2 } from 'lucide-react';
import { CustomizeSheet } from '../../Components/Customer/CustomizeSheet';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

function formatQueue(num) {
    if (!num) {
        return '—';
    }
    return `#${String(num).padStart(3, '0')}`;
}

export default function Pos({ todayWib, categories, products, queueOrders }) {
    const { auth, flash, errors } = usePage().props;
    const [tab, setTab] = useState('pos');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [customizingProduct, setCustomizingProduct] = useState(null);
    const [cart, setCart] = useState([]);
    const [customerName, setCustomerName] = useState('Tamu Kedai');
    const [customerPhone, setCustomerPhone] = useState('');
    const [orderType, setOrderType] = useState('dine_in');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [voucherCode, setVoucherCode] = useState('');
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const filteredProducts = useMemo(() => {
        if (selectedCategory === 'all') {
            return products;
        }
        return products.filter((p) => p.category?.slug === selectedCategory);
    }, [products, selectedCategory]);

    const handleAddToCart = (entry) => {
        const sortedIds = [...entry.modifier_ids].sort((a, b) => a - b);
        const key = `${entry.product.id}:${sortedIds.join(',')}:${entry.notes}`;

        setCart((prev) => {
            const idx = prev.findIndex((item) => item.key === key);
            if (idx >= 0) {
                const updated = [...prev];
                updated[idx] = {
                    ...updated[idx],
                    quantity: updated[idx].quantity + entry.quantity,
                };
                return updated;
            }
            return [...prev, { ...entry, key }];
        });
    };

    const updateQty = (idx, nextQty) => {
        if (nextQty <= 0) {
            setCart((prev) => prev.filter((_, i) => i !== idx));
            return;
        }
        setCart((prev) => prev.map((item, i) => (i === idx ? { ...item, quantity: nextQty } : item)));
    };

    const totalAmount = cart.reduce((sum, item) => sum + item.unit_total * item.quantity, 0);

    const submitPosOrder = (e) => {
        e.preventDefault();
        if (cart.length === 0 || submitting) {
            return;
        }

        setSubmitting(true);
        router.post(
            '/pos/orders',
            {
                customer_name: customerName,
                customer_phone: customerPhone,
                order_type: orderType,
                payment_method: paymentMethod,
                voucher_code: voucherCode.trim() || null,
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
                    setCart([]);
                    setCustomerName('Tamu Kedai');
                    setCustomerPhone('');
                    setVoucherCode('');
                    setNotes('');
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <>
            <Head title="POS Kasir & Antrean WIB" />

            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                        <div>
                            <p className="font-serif text-xl font-bold tracking-tight">
                                ROAST <span className="text-[#C47344]">&amp;</span> RISE · POS
                            </p>
                            <p className="text-xs text-[#2B1D16]/65 tabular-nums">
                                Tanggal WIB: {todayWib} · Staf: {auth?.user?.name}
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                            {auth?.user?.role === 'admin' && (
                                <>
                                    <Link
                                        href="/admin"
                                        className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                                    >
                                        Admin Katalog
                                    </Link>
                                    <Link
                                        href="/admin/reports"
                                        className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                                    >
                                        Laporan
                                    </Link>
                                </>
                            )}
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                Keluar
                            </button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-5 rounded-2xl border border-[#1B3B2B]/20 bg-[#1B3B2B]/10 px-4 py-3 text-xs font-medium text-[#1B3B2B]">
                            {flash.success}
                        </div>
                    )}

                    {/* Mode Switcher */}
                    <div className="mb-6 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setTab('pos')}
                            className={`rounded-full px-5 py-2 text-xs font-semibold ${
                                tab === 'pos'
                                    ? 'bg-[#1B3B2B] text-white'
                                    : 'border border-[#EAE3D9] bg-white text-[#2B1D16]'
                            }`}
                        >
                            Kasir POS
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('queue')}
                            className={`rounded-full px-5 py-2 text-xs font-semibold tabular-nums ${
                                tab === 'queue'
                                    ? 'bg-[#1B3B2B] text-white'
                                    : 'border border-[#EAE3D9] bg-white text-[#2B1D16]'
                            }`}
                        >
                            Papan Antrean WIB ({queueOrders.length})
                        </button>
                    </div>

                    {tab === 'pos' && (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                            {/* Left: Menu Picker */}
                            <div className="space-y-4 lg:col-span-7">
                                <div className="flex gap-2 overflow-x-auto pb-1">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCategory('all')}
                                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                            selectedCategory === 'all'
                                                ? 'bg-[#1B3B2B] text-white'
                                                : 'border border-[#EAE3D9] bg-white'
                                        }`}
                                    >
                                        Semua
                                    </button>
                                    {categories.map((cat) => (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            onClick={() => setSelectedCategory(cat.slug)}
                                            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                                selectedCategory === cat.slug
                                                    ? 'bg-[#1B3B2B] text-white'
                                                    : 'border border-[#EAE3D9] bg-white'
                                            }`}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {filteredProducts.map((product) => {
                                        const soldOut =
                                            !product.is_available ||
                                            (product.track_stock && product.stock <= 0);
                                        return (
                                            <div
                                                key={product.id}
                                                className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-3.5"
                                            >
                                                <div>
                                                    <p className="font-serif text-base font-semibold">
                                                        {product.name}
                                                    </p>
                                                    <p className="mt-1 text-xs font-bold text-[#1B3B2B] tabular-nums">
                                                        {formatRupiah(product.price)}
                                                    </p>
                                                    {product.track_stock && (
                                                        <p className="mt-0.5 text-[11px] text-[#2B1D16]/65 tabular-nums">
                                                            Stok: {product.stock}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    disabled={soldOut}
                                                    onClick={() => setCustomizingProduct(product)}
                                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B3B2B] text-white disabled:bg-[#EAE3D9]"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Right: POS Cart & Payment */}
                            <form
                                onSubmit={submitPosOrder}
                                className="space-y-4 rounded-3xl border border-[#EAE3D9] bg-white p-5 lg:col-span-5"
                            >
                                <h2 className="font-serif text-xl font-semibold">Pesanan Kasir</h2>

                                {cart.length === 0 ? (
                                    <p className="py-6 text-center text-xs text-[#2B1D16]/60">
                                        Pilih menu di sebelah kiri untuk memulai transaksi.
                                    </p>
                                ) : (
                                    <div className="space-y-2.5">
                                        {cart.map((item, idx) => (
                                            <div
                                                key={item.key}
                                                className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF7F2] p-3 text-xs"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="font-semibold">{item.product.name}</p>
                                                    {item.modifiers?.length > 0 && (
                                                        <p className="text-[#2B1D16]/65">
                                                            {item.modifiers.map((m) => m.name).join(', ')}
                                                        </p>
                                                    )}
                                                    <p className="mt-1 font-bold text-[#1B3B2B] tabular-nums">
                                                        {formatRupiah(item.unit_total * item.quantity)}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQty(idx, item.quantity - 1)}
                                                        className="rounded-full border border-[#EAE3D9] bg-white p-1"
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="w-5 text-center font-semibold tabular-nums">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQty(idx, item.quantity + 1)}
                                                        className="rounded-full border border-[#EAE3D9] bg-white p-1"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setCart((p) => p.filter((_, i) => i !== idx))}
                                                        className="p-1 text-red-700"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="grid grid-cols-3 gap-2 text-xs">
                                    {[
                                        { value: 'dine_in', label: 'Dine In' },
                                        { value: 'takeaway', label: 'Takeaway' },
                                        { value: 'delivery', label: 'Delivery' },
                                    ].map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setOrderType(opt.value)}
                                            className={`rounded-xl border py-2 font-semibold ${
                                                orderType === opt.value
                                                    ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                                                    : 'border-[#EAE3D9] bg-[#FAF7F2]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                <div className="grid grid-cols-3 gap-2 text-xs">
                                    {[
                                        { value: 'cash', label: 'Tunai' },
                                        { value: 'qris_manual', label: 'QRIS' },
                                        { value: 'transfer_manual', label: 'Transfer' },
                                    ].map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setPaymentMethod(opt.value)}
                                            className={`rounded-xl border py-2 font-semibold ${
                                                paymentMethod === opt.value
                                                    ? 'border-[#C47344] bg-[#C47344] text-white'
                                                    : 'border-[#EAE3D9] bg-[#FAF7F2]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                <input
                                    type="text"
                                    placeholder="Nama pelanggan"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    required
                                />

                                <input
                                    type="text"
                                    placeholder="No. HP (opsional)"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                />

                                <input
                                    type="text"
                                    placeholder="Kode voucher (opsional)"
                                    value={voucherCode}
                                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 font-mono text-sm uppercase"
                                />

                                {Object.keys(errors ?? {}).length > 0 && (
                                    <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                                        {Object.values(errors).map((err, i) => (
                                            <p key={i}>{err}</p>
                                        ))}
                                    </div>
                                )}

                                <div className="flex items-center justify-between border-t border-[#EAE3D9] pt-3">
                                    <div>
                                        <p className="text-xs text-[#2B1D16]/65">Total Bayar</p>
                                        <p className="text-lg font-bold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(totalAmount)}
                                        </p>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={cart.length === 0 || submitting}
                                        className="rounded-full bg-[#1B3B2B] px-5 py-3 text-xs font-semibold text-white disabled:opacity-50"
                                    >
                                        Bayar &amp; Masuk Antrean
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {tab === 'queue' && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {queueOrders.map((order) => (
                                <div
                                    key={order.id}
                                    className="flex flex-col justify-between rounded-2xl border border-[#EAE3D9] bg-white p-4"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-serif text-2xl font-bold text-[#1B3B2B] tabular-nums">
                                                {formatQueue(order.queue_number)}
                                            </span>
                                            <span className="rounded-full bg-[#EFE6D8] px-2.5 py-1 text-[10px] font-semibold uppercase">
                                                {order.order_status}
                                            </span>
                                        </div>

                                        <p className="mt-1 font-mono text-xs text-[#2B1D16]/65">
                                            {order.order_number} · {order.customer_name}
                                        </p>

                                        <div className="mt-3 space-y-1 border-t border-[#EAE3D9] pt-2 text-xs">
                                            {order.items?.map((item) => (
                                                <p key={item.id}>
                                                    {item.quantity}x {item.product_name}
                                                </p>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mt-4 space-y-2 border-t border-[#EAE3D9] pt-3">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-semibold uppercase text-[#C47344]">
                                                {order.payment_status}
                                            </span>
                                            <span className="font-bold text-[#1B3B2B] tabular-nums">
                                                {formatRupiah(order.total_amount)}
                                            </span>
                                        </div>

                                        {order.payment_status !== 'paid' && order.payment_status !== 'cancelled' && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    router.patch(`/staff/orders/${order.id}/verify-payment`)
                                                }
                                                className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#C47344] px-3 py-1.5 text-xs font-semibold text-white"
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                Verifikasi Lunas
                                            </button>
                                        )}

                                        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                                            {[
                                                { value: 'preparing', label: 'Racik' },
                                                { value: 'ready', label: 'Siap' },
                                                { value: 'completed', label: 'Selesai' },
                                                { value: 'cancelled', label: 'Batal' },
                                            ].map((btn) => (
                                                <button
                                                    key={btn.value}
                                                    type="button"
                                                    onClick={() =>
                                                        router.patch(`/staff/orders/${order.id}/status`, {
                                                            order_status: btn.value,
                                                        })
                                                    }
                                                    className="rounded-lg border border-[#EAE3D9] bg-[#FAF7F2] py-1.5 font-semibold hover:bg-[#EFE6D8]"
                                                >
                                                    {btn.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            <CustomizeSheet
                product={customizingProduct}
                onClose={() => setCustomizingProduct(null)}
                onAddToCart={handleAddToCart}
            />
        </>
    );
}
