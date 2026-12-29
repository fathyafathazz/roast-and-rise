import { useEffect, useMemo, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Plus, ReceiptText, Search, ShoppingBag } from 'lucide-react';
import { CartCheckoutSheet } from '../../Components/Customer/CartCheckoutSheet';
import { CustomizeSheet } from '../../Components/Customer/CustomizeSheet';

const CART_STORAGE_KEY = 'roast_rise_cart_v1';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function Menu({ categories, products, filters }) {
    const { auth, flash } = usePage().props;
    const [selectedCategory, setSelectedCategory] = useState(filters?.category || 'all');
    const [search, setSearch] = useState(filters?.search || '');
    const [customizingProduct, setCustomizingProduct] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);

    const [cart, setCart] = useState(() => {
        if (typeof window === 'undefined') {
            return [];
        }
        try {
            const raw = window.localStorage.getItem(CART_STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch {
            // Ignore storage errors
        }
    }, [cart]);

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchCategory =
                selectedCategory === 'all' || product.category?.slug === selectedCategory;
            const query = search.trim().toLowerCase();
            const matchSearch =
                query === '' ||
                product.name.toLowerCase().includes(query) ||
                (product.description ?? '').toLowerCase().includes(query);

            return matchCategory && matchSearch;
        });
    }, [products, selectedCategory, search]);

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

    const handleUpdateQty = (idx, nextQty) => {
        if (nextQty <= 0) {
            setCart((prev) => prev.filter((_, i) => i !== idx));
            return;
        }
        setCart((prev) =>
            prev.map((item, i) => (i === idx ? { ...item, quantity: nextQty } : item)),
        );
    };

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.unit_total * item.quantity, 0);

    return (
        <>
            <Head title="Katalog & Pesan" />

            <div className="min-h-screen bg-[#FAF7F2] pb-24 text-[#2B1D16]">
                {/* Sticky Top Bar */}
                <header className="sticky top-0 z-30 border-b border-[#EAE3D9] bg-[#FAF7F2]/95 backdrop-blur-sm">
                    <div className="mx-auto max-w-6xl px-4 py-3.5 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/"
                                    aria-label="Kembali ke beranda"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-white text-[#2B1D16]"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Link>
                                <div>
                                    <p className="font-serif text-lg font-bold tracking-tight sm:text-xl">
                                        ROAST <span className="text-[#C47344]">&amp;</span> RISE
                                    </p>
                                    <p className="text-xs text-[#2B1D16]/65">
                                        {auth?.user ? `Halo, ${auth.user.name}` : 'Pesan Kopi & Bakery'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5">
                                {totalItems > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setCartOpen(true)}
                                        className="hidden items-center gap-2 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white tabular-nums sm:inline-flex"
                                    >
                                        <ShoppingBag className="h-3.5 w-3.5" />
                                        Keranjang ({totalItems}) · {formatRupiah(totalAmount)}
                                    </button>
                                )}

                                {auth?.user ? (
                                    <Link
                                        href="/orders"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE3D9] bg-white px-3.5 py-2 text-xs font-semibold text-[#1B3B2B]"
                                    >
                                        <ReceiptText className="h-3.5 w-3.5" />
                                        Pesanan
                                    </Link>
                                ) : (
                                    <Link
                                        href="/login"
                                        className="rounded-full border border-[#EAE3D9] bg-white px-4 py-2 text-xs font-semibold text-[#2B1D16]"
                                    >
                                        Masuk
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="relative sm:w-80">
                                <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#2B1D16]/45" />
                                <input
                                    type="search"
                                    placeholder="Cari kopi, matcha, atau croissant..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full rounded-full border border-[#EAE3D9] bg-white py-2 pr-4 pl-10 text-sm focus:border-[#1B3B2B] focus:outline-none"
                                />
                            </div>

                            <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategory('all')}
                                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                        selectedCategory === 'all'
                                            ? 'bg-[#1B3B2B] text-white'
                                            : 'border border-[#EAE3D9] bg-white text-[#2B1D16]'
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
                                                : 'border border-[#EAE3D9] bg-white text-[#2B1D16]'
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-2xl border border-[#1B3B2B]/20 bg-[#1B3B2B]/10 px-4 py-3 text-xs font-medium text-[#1B3B2B]">
                            {flash.success}
                        </div>
                    )}

                    {filteredProducts.length === 0 ? (
                        <p className="py-16 text-center text-sm text-[#2B1D16]/60">
                            Menu tidak ditemukan untuk pencarian ini.
                        </p>
                    ) : (
                        <main className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {filteredProducts.map((product) => {
                                const soldOut =
                                    !product.is_available ||
                                    (product.track_stock && product.stock <= 0);

                                return (
                                    <article
                                        key={product.id}
                                        className="flex items-center justify-between gap-3.5 rounded-2xl border border-[#EAE3D9] bg-white p-4"
                                    >
                                        <div className="flex items-center gap-3.5">
                                            <img
                                                src={
                                                    product.image ||
                                                    '/images/products/brown-butter-latte.svg'
                                                }
                                                alt={product.name}
                                                className="h-20 w-20 shrink-0 rounded-2xl border border-[#EAE3D9] bg-[#FAF7F2] object-cover"
                                            />
                                            <div>
                                                <h2 className="font-serif text-base font-semibold text-[#2B1D16]">
                                                    {product.name}
                                                </h2>
                                                <p className="mt-0.5 line-clamp-2 text-xs text-[#2B1D16]/65">
                                                    {product.description}
                                                </p>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <span className="font-sans text-sm font-bold text-[#1B3B2B] tabular-nums">
                                                        {formatRupiah(product.price)}
                                                    </span>
                                                    {product.track_stock && (
                                                        <span className="rounded-full bg-[#EFE6D8] px-2 py-0.5 text-[10px] font-semibold text-[#2B1D16] tabular-nums">
                                                            {soldOut ? 'Habis' : `Stok ${product.stock}`}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={soldOut}
                                            onClick={() => setCustomizingProduct(product)}
                                            aria-label={`Pilih ${product.name}`}
                                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B3B2B] text-white disabled:bg-[#EAE3D9] disabled:text-[#2B1D16]/40"
                                        >
                                            <Plus className="h-4 w-4" />
                                        </button>
                                    </article>
                                );
                            })}
                        </main>
                    )}
                </div>

                {/* Sticky Bottom Cart Bar (Mobile) */}
                {totalItems > 0 && (
                    <div className="fixed inset-x-0 bottom-4 z-40 mx-auto max-w-lg px-4 sm:hidden">
                        <button
                            type="button"
                            onClick={() => setCartOpen(true)}
                            className="flex w-full items-center justify-between rounded-full bg-[#1B3B2B] px-5 py-3.5 text-sm font-semibold text-white"
                        >
                            <span className="inline-flex items-center gap-2 tabular-nums">
                                <ShoppingBag className="h-4 w-4" />
                                Lihat Keranjang ({totalItems})
                            </span>
                            <span className="tabular-nums">{formatRupiah(totalAmount)}</span>
                        </button>
                    </div>
                )}
            </div>

            <CustomizeSheet
                product={customizingProduct}
                onClose={() => setCustomizingProduct(null)}
                onAddToCart={handleAddToCart}
            />

            <CartCheckoutSheet
                open={cartOpen}
                onClose={() => setCartOpen(false)}
                cart={cart}
                onUpdateQty={handleUpdateQty}
                onRemoveItem={(idx) => setCart((prev) => prev.filter((_, i) => i !== idx))}
                onClearCart={() => setCart([])}
            />
        </>
    );
}
