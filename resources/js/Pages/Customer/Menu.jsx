import { BrandLogo } from "../../Components/BrandLogo";
import { useEffect, useMemo, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowLeft, Minus, Plus, Search, ShoppingBag } from "lucide-react";
import { NotificationBell } from "../../Components/NotificationBell";
import { ProfileMenu } from "../../Components/ProfileMenu";
import { CartCheckoutSheet } from "../../Components/Customer/CartCheckoutSheet";
import { CustomizeSheet } from "../../Components/Customer/CustomizeSheet";

const CART_STORAGE_KEY = "roast_rise_cart_v1";

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

const FALLBACK_IMAGE = "/images/assets/showcase_caramel_latte.webp";

// Warna area foto mengikuti kategori
function tintFor(slug = "") {
    if (/tea|choco|matcha/.test(slug)) return "#E3EADB";
    if (/bake|pastry|cake|food/.test(slug)) return "#F8E1D0";
    return "#F1E4CF";
}

const isSoldOut = (product) =>
    !product.is_available || (product.track_stock && product.stock <= 0);

function ProductCard({ product, inCart, onSelect }) {
    const soldOut = isSoldOut(product);
    const lowStock =
        product.track_stock && product.stock > 0 && product.stock <= 5;

    return (
        <article className="group relative flex overflow-hidden sm:flex-col rounded-3xl border border-[#EAE3D9] bg-white transition duration-200 hover:-translate-y-1 hover:shadow-lg">
            <div
                className="relative m-2.5 h-28 w-28 shrink-0 self-center overflow-hidden rounded-2xl sm:m-0 sm:aspect-square sm:h-auto sm:w-full sm:self-auto sm:rounded-none"
                style={{ backgroundColor: tintFor(product.category?.slug) }}
            >
                <img
                    src={product.image || FALLBACK_IMAGE}
                    alt=""
                    loading="lazy"
                    className={`h-full w-full object-cover mix-blend-multiply transition duration-300 group-hover:scale-105 ${soldOut ? "opacity-35 grayscale" : ""}`}
                />
                {(soldOut || lowStock) && (
                    <span className="absolute top-1.5 left-1.5 rounded-full bg-white px-2 py-0.5 sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 text-[11px] font-bold">
                        {soldOut ? "Habis" : `Sisa ${product.stock}`}
                    </span>
                )}
                {inCart > 0 && (
                    <span className="absolute right-1.5 bottom-1.5 rounded-full bg-[#C47344] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums sm:top-3 sm:right-3 sm:bottom-auto sm:px-2.5 sm:py-1">
                        {inCart}
                        <span className="sm:hidden">×</span>
                        <span className="hidden sm:inline"> di keranjang</span>
                    </span>
                )}
            </div>
            <div className="flex min-w-0 flex-1 flex-col py-3 pr-3 sm:p-4">
                <h3 className="font-serif text-sm leading-snug font-semibold sm:text-base">
                    {product.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#2B1D16]/70 sm:hidden">
                    {product.description}
                </p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <span className="text-sm font-bold text-[#1B3B2B] tabular-nums">
                        {formatRupiah(product.price)}
                    </span>
                    <span
                        aria-hidden="true"
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${soldOut ? "bg-[#EAE3D9] text-[#2B1D16]/40" : "bg-[#1B3B2B] text-white"}`}
                    >
                        <Plus className="h-4 w-4" />
                    </span>
                </div>
            </div>
            <button
                type="button"
                disabled={soldOut}
                onClick={() => onSelect(product)}
                aria-label={`Pilih ${product.name}, ${formatRupiah(product.price)}`}
                className="absolute inset-0 rounded-3xl focus-visible:ring-4 focus-visible:ring-[#1B3B2B] focus-visible:outline-none focus-visible:ring-inset disabled:cursor-not-allowed"
            />
        </article>
    );
}

export default function Menu({ categories, products, filters }) {
    const { auth, flash } = usePage().props;
    const [selectedCategory, setSelectedCategory] = useState(
        filters?.category || "all",
    );
    const [search, setSearch] = useState(filters?.search || "");
    const [customizingProduct, setCustomizingProduct] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);

    const [cart, setCart] = useState(() => {
        if (typeof window === "undefined") {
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
                selectedCategory === "all" ||
                product.category?.slug === selectedCategory;
            const query = search.trim().toLowerCase();
            const matchSearch =
                query === "" ||
                product.name.toLowerCase().includes(query) ||
                (product.description ?? "").toLowerCase().includes(query);

            return matchCategory && matchSearch;
        });
    }, [products, selectedCategory, search]);

    const handleAddToCart = (entry) => {
        const sortedIds = [...entry.modifier_ids].sort((a, b) => a - b);
        const key = `${entry.product.id}:${sortedIds.join(",")}:${entry.notes}`;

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
            prev.map((item, i) =>
                i === idx ? { ...item, quantity: nextQty } : item,
            ),
        );
    };

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cart.reduce(
        (sum, item) => sum + item.unit_total * item.quantity,
        0,
    );

    const quantityInCart = (id) =>
        cart.reduce(
            (sum, item) => (item.product.id === id ? sum + item.quantity : sum),
            0,
        );

    // Kelompokkan per kategori sesuai urutan dari backend
    const sections = [
        ...categories.map((cat) => ({
            key: cat.slug,
            name: cat.name,
            items: filteredProducts.filter(
                (p) => p.category?.slug === cat.slug,
            ),
        })),
        {
            key: "lainnya",
            name: "Lainnya",
            items: filteredProducts.filter(
                (p) => !categories.some((c) => c.slug === p.category?.slug),
            ),
        },
    ].filter((section) => section.items.length > 0);

    const highlight =
        selectedCategory === "all" && search.trim() === ""
            ? (products.find((p) => p.is_featured && !isSoldOut(p)) ??
              products.find((p) => !isSoldOut(p)))
            : null;

    const stepClass =
        "inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#EFE6D8]";

    return (
        <>
            <Head title="Katalog & Pesan" />

            <div className="min-h-screen bg-[#FAF7F2] pb-24 text-[#2B1D16]">
                {/* Sticky Top Bar */}
                <header className="sticky top-0 z-30 border-b border-[#EAE3D9] bg-[#FAF7F2]/95 backdrop-blur-sm">
                    <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/"
                                    aria-label="Kembali ke beranda"
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-white text-[#2B1D16]"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Link>
                                <BrandLogo href="/menu" />
                                <div>
                                    <p className="font-serif text-lg font-bold tracking-tight sm:text-xl">
                                        ROAST{" "}
                                        <span className="text-[#C47344]">
                                            &amp;
                                        </span>{" "}
                                        RISE
                                    </p>
                                    <p className="text-xs text-[#2B1D16]/65">
                                        {auth?.user
                                            ? `Halo, ${auth.user.name}`
                                            : "Pesan Kopi & Bakery"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5">
                                {totalItems > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setCartOpen(true)}
                                        className="hidden items-center gap-2 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white tabular-nums sm:inline-flex lg:hidden"
                                    >
                                        <ShoppingBag className="h-3.5 w-3.5" />
                                        Keranjang ({totalItems}) ·{" "}
                                        {formatRupiah(totalAmount)}
                                    </button>
                                )}

                                {auth?.user ? (
                                    <>
                                        <NotificationBell />
                                        <ProfileMenu
                                            icon="menu"
                                            showName={false}
                                        />
                                    </>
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

                            <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategory("all")}
                                    className={`shrink-0 min-h-10 rounded-full px-4 text-xs font-semibold transition ${
                                        selectedCategory === "all"
                                            ? "bg-[#1B3B2B] text-white"
                                            : "border border-[#EAE3D9] bg-white text-[#2B1D16]"
                                    }`}
                                >
                                    Semua
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() =>
                                            setSelectedCategory(cat.slug)
                                        }
                                        className={`shrink-0 min-h-10 rounded-full px-4 text-xs font-semibold transition ${
                                            selectedCategory === cat.slug
                                                ? "bg-[#1B3B2B] text-white"
                                                : "border border-[#EAE3D9] bg-white text-[#2B1D16]"
                                        }`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </header>

                <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="mb-4 rounded-2xl border border-[#1B3B2B]/20 bg-[#1B3B2B]/10 px-4 py-3 text-xs font-medium text-[#1B3B2B]">
                            {flash.success}
                        </div>
                    )}

                    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
                        <main className="min-w-0 space-y-8">
                            {highlight && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCustomizingProduct(highlight)
                                    }
                                    className="flex w-full items-center justify-between gap-4 overflow-hidden rounded-3xl bg-[#1B3B2B] p-5 text-left text-[#FAF7F2] sm:p-7"
                                >
                                    <span>
                                        <span className="text-xs font-semibold tracking-[0.2em] text-[#FFD98A] uppercase">
                                            Coba yang ini
                                        </span>
                                        <span className="mt-2 block font-serif text-xl font-semibold sm:text-3xl">
                                            {highlight.name}
                                        </span>
                                        <span className="mt-2 line-clamp-2 block max-w-md text-xs text-[#EFE6D8]/85 sm:text-sm">
                                            {highlight.description}
                                        </span>
                                        <span className="mt-4 inline-block rounded-full bg-[#FAF7F2] px-4 py-2 text-xs font-bold text-[#1B3B2B] tabular-nums">
                                            Pesan ·{" "}
                                            {formatRupiah(highlight.price)}
                                        </span>
                                    </span>
                                    <img
                                        src={highlight.image || FALLBACK_IMAGE}
                                        alt=""
                                        className="h-28 w-28 shrink-0 rounded-full border-4 border-[#FAF7F2]/20 object-cover sm:h-40 sm:w-40"
                                    />
                                </button>
                            )}

                            {sections.length === 0 ? (
                                <p className="py-16 text-center text-sm text-[#2B1D16]/70">
                                    Menu tidak ditemukan untuk pencarian ini.
                                </p>
                            ) : (
                                sections.map((section) => (
                                    <section key={section.key}>
                                        <h2 className="mb-3 font-serif text-xl font-semibold sm:text-2xl">
                                            {section.name}
                                        </h2>
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                                            {section.items.map((product) => (
                                                <ProductCard
                                                    key={product.id}
                                                    product={product}
                                                    inCart={quantityInCart(
                                                        product.id,
                                                    )}
                                                    onSelect={
                                                        setCustomizingProduct
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </section>
                                ))
                            )}
                        </main>

                        {/* Ringkasan keranjang (desktop) */}
                        <aside className="sticky top-36 hidden max-h-[calc(100vh-10rem)] flex-col rounded-3xl border border-[#EAE3D9] bg-white p-5 lg:flex">
                            <h2 className="font-serif text-lg font-semibold">
                                Pesananmu
                            </h2>
                            {cart.length === 0 ? (
                                <p className="py-10 text-center text-sm text-[#2B1D16]/65">
                                    Belum ada pesanan. Pilih menu di samping.
                                </p>
                            ) : (
                                <>
                                    <ul className="mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto">
                                        {cart.map((item, idx) => (
                                            <li
                                                key={item.key}
                                                className="flex gap-3 border-b border-[#EAE3D9] pb-3"
                                            >
                                                <img
                                                    src={
                                                        item.product.image ||
                                                        FALLBACK_IMAGE
                                                    }
                                                    alt=""
                                                    className="h-12 w-12 rounded-xl object-cover"
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold">
                                                        {item.product.name}
                                                    </p>
                                                    {(item.modifier_ids.length >
                                                        0 ||
                                                        item.notes) && (
                                                        <p className="truncate text-[11px] text-[#2B1D16]/65">
                                                            {[
                                                                item
                                                                    .modifier_ids
                                                                    .length >
                                                                    0 &&
                                                                    `${item.modifier_ids.length} add-on`,
                                                                item.notes,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(" · ")}
                                                        </p>
                                                    )}
                                                    <div className="mt-1 flex items-center justify-between">
                                                        <div className="flex items-center text-sm tabular-nums">
                                                            <button
                                                                type="button"
                                                                className={
                                                                    stepClass
                                                                }
                                                                onClick={() =>
                                                                    handleUpdateQty(
                                                                        idx,
                                                                        item.quantity -
                                                                            1,
                                                                    )
                                                                }
                                                                aria-label={`Kurangi ${item.product.name}`}
                                                            >
                                                                <Minus className="h-3.5 w-3.5" />
                                                            </button>
                                                            <span className="w-6 text-center font-semibold">
                                                                {item.quantity}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                className={
                                                                    stepClass
                                                                }
                                                                onClick={() =>
                                                                    handleUpdateQty(
                                                                        idx,
                                                                        item.quantity +
                                                                            1,
                                                                    )
                                                                }
                                                                aria-label={`Tambah ${item.product.name}`}
                                                            >
                                                                <Plus className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                        <span className="text-xs font-bold tabular-nums">
                                                            {formatRupiah(
                                                                item.unit_total *
                                                                    item.quantity,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-4 flex items-center justify-between">
                                        <span className="text-sm text-[#2B1D16]/70">
                                            Total estimasi
                                        </span>
                                        <span className="text-lg font-bold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(totalAmount)}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setCartOpen(true)}
                                        className="mt-3 min-h-12 rounded-full bg-[#1B3B2B] text-sm font-semibold text-white"
                                    >
                                        Lanjut ke Pesanan
                                    </button>
                                </>
                            )}
                        </aside>
                    </div>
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
                            <span className="tabular-nums">
                                {formatRupiah(totalAmount)}
                            </span>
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
                onRemoveItem={(idx) =>
                    setCart((prev) => prev.filter((_, i) => i !== idx))
                }
                onClearCart={() => {
                    try {
                        window.localStorage.removeItem(CART_STORAGE_KEY);
                    } catch {
                        // Ignore storage errors
                    }
                    setCart([]);
                }}
            />
        </>
    );
}
