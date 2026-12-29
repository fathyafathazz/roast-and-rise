import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { LogOut, Minus, Plus, ShieldAlert, Trash2 } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function Catalog({
    demoMode,
    categories,
    products,
    modifierGroups,
    vouchers = [],
    articles = [],
    reviews = [],
}) {
    const [tab, setTab] = useState('products');
    const [editingProduct, setEditingProduct] = useState(null);

    const productForm = useForm({
        category_id: categories[0]?.id ?? '',
        name: '',
        price: 35000,
        description: '',
        image: '/images/products/brown-butter-latte.svg',
        is_available: true,
        is_featured: false,
        is_active: true,
        track_stock: false,
        stock: 0,
        modifier_group_ids: [],
    });

    const categoryForm = useForm({
        name: '',
        sort_order: 0,
        is_active: true,
    });

    const groupForm = useForm({
        name: '',
        is_required: false,
        min_select: 0,
        max_select: 1,
    });

    const modifierForm = useForm({
        modifier_group_id: modifierGroups[0]?.id ?? '',
        name: '',
        price_delta: 0,
        is_available: true,
    });

    const voucherForm = useForm({
        code: '',
        name: '',
        discount_type: 'fixed',
        discount_value: 5000,
        min_subtotal: 0,
        max_discount: '',
        usage_limit: '',
        expires_at: '',
        is_active: true,
    });

    const articleForm = useForm({
        title: '',
        excerpt: '',
        body: '',
        thumbnail: '/images/articles/single-origin-gayo.svg',
        is_published: true,
    });

    const startEditProduct = (product) => {
        setEditingProduct(product);
        productForm.setData({
            category_id: product.category_id,
            name: product.name,
            price: product.price,
            description: product.description ?? '',
            image: product.image ?? '',
            is_available: product.is_available,
            is_featured: product.is_featured,
            is_active: product.is_active,
            track_stock: product.track_stock,
            stock: product.stock,
            modifier_group_ids: product.modifier_groups?.map((g) => g.id) ?? [],
        });
    };

    const resetProductForm = () => {
        setEditingProduct(null);
        productForm.reset();
    };

    const submitProduct = (e) => {
        e.preventDefault();
        if (editingProduct) {
            productForm.put(`/admin/products/${editingProduct.id}`, {
                onSuccess: () => resetProductForm(),
            });
        } else {
            productForm.post('/admin/products', {
                onSuccess: () => productForm.reset('name', 'description', 'stock'),
            });
        }
    };

    const toggleModifierGroup = (groupId) => {
        const exists = productForm.data.modifier_group_ids.includes(groupId);
        productForm.setData(
            'modifier_group_ids',
            exists
                ? productForm.data.modifier_group_ids.filter((id) => id !== groupId)
                : [...productForm.data.modifier_group_ids, groupId],
        );
    };

    const adjustStock = (productId, delta) => {
        router.patch(`/admin/products/${productId}/stock`, { delta }, { preserveScroll: true });
    };

    return (
        <>
            <Head title="Admin Katalog & Stok" />

            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
                        <div>
                            <p className="font-serif text-xl font-bold tracking-tight">
                                ROAST <span className="text-[#C47344]">&amp;</span> RISE
                            </p>
                            <p className="text-xs text-[#2B1D16]/65">
                                Panel Admin · Menu, Modifier &amp; Stok
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/admin/reports"
                                className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                            >
                                Laporan &amp; Kas Kecil
                            </Link>
                            <Link
                                href="/pos"
                                className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                            >
                                POS Kasir
                            </Link>
                            <a
                                href="/"
                                className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                            >
                                Lihat Landing
                            </a>
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2B1D16]"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                Keluar
                            </button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
                    {demoMode && (
                        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#C47344]/30 bg-[#EFE6D8] px-4 py-3 text-xs text-[#2B1D16]">
                            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C47344]" />
                            <p>
                                <strong>Mode Demo Publik Aktif:</strong> Upload file dan hapus massal dinonaktifkan untuk menjaga data contoh tetap aman.
                            </p>
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="mb-6 flex flex-wrap gap-2">
                        {[
                            { key: 'products', label: `Produk & Stok (${products.length})` },
                            { key: 'categories', label: `Kategori (${categories.length})` },
                            { key: 'modifiers', label: `Modifier (${modifierGroups.length})` },
                            { key: 'vouchers', label: `Voucher (${vouchers.length})` },
                            { key: 'articles', label: `Artikel (${articles.length})` },
                            { key: 'reviews', label: `Ulasan (${reviews.length})` },
                        ].map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => setTab(item.key)}
                                className={`rounded-full px-5 py-2 text-xs font-semibold tabular-nums transition-colors ${
                                    tab === item.key
                                        ? 'bg-[#1B3B2B] text-white'
                                        : 'border border-[#EAE3D9] bg-white text-[#2B1D16] hover:bg-[#EFE6D8]'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {/* TAB: PRODUCTS */}
                    {tab === 'products' && (
                        <div className="grid gap-8 lg:grid-cols-12">
                            <form
                                onSubmit={submitProduct}
                                className="space-y-4 rounded-3xl border border-[#EAE3D9] bg-white p-6 lg:col-span-5"
                            >
                                <div className="flex items-center justify-between">
                                    <h2 className="font-serif text-xl font-semibold">
                                        {editingProduct ? 'Ubah Produk' : 'Tambah Produk'}
                                    </h2>
                                    {editingProduct && (
                                        <button
                                            type="button"
                                            onClick={resetProductForm}
                                            className="text-xs font-semibold text-[#C47344]"
                                        >
                                            Batal
                                        </button>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-[#2B1D16]/75">Kategori</label>
                                    <select
                                        value={productForm.data.category_id}
                                        onChange={(e) => productForm.setData('category_id', Number(e.target.value))}
                                        className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                        required
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-[#2B1D16]/75">Nama Produk</label>
                                    <input
                                        type="text"
                                        value={productForm.data.name}
                                        onChange={(e) => productForm.setData('name', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-[#2B1D16]/75">Harga (Rupiah)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={productForm.data.price}
                                        onChange={(e) => productForm.setData('price', Number(e.target.value))}
                                        className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                        required
                                    />
                                </div>

                                <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={productForm.data.is_active}
                                            onChange={(e) => productForm.setData('is_active', e.target.checked)}
                                        />
                                        Aktif
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={productForm.data.is_available}
                                            onChange={(e) => productForm.setData('is_available', e.target.checked)}
                                        />
                                        Tersedia
                                    </label>
                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={productForm.data.track_stock}
                                            onChange={(e) => productForm.setData('track_stock', e.target.checked)}
                                        />
                                        Lacak Stok
                                    </label>
                                </div>

                                {productForm.data.track_stock && (
                                    <div>
                                        <label className="text-xs font-semibold text-[#2B1D16]/75">Stok Awal</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={productForm.data.stock}
                                            onChange={(e) => productForm.setData('stock', Number(e.target.value))}
                                            className="mt-1 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                        />
                                    </div>
                                )}

                                {modifierGroups.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-[#2B1D16]/75">Grup Modifier</p>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {modifierGroups.map((group) => (
                                                <label
                                                    key={group.id}
                                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-1 text-xs"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={productForm.data.modifier_group_ids.includes(group.id)}
                                                        onChange={() => toggleModifierGroup(group.id)}
                                                    />
                                                    {group.name}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={productForm.processing}
                                    className="w-full rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2B1D16]"
                                >
                                    {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
                                </button>
                            </form>

                            <div className="space-y-3 lg:col-span-7">
                                {products.map((product) => (
                                    <div
                                        key={product.id}
                                        className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE3D9] bg-white p-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-serif text-lg font-semibold">{product.name}</h3>
                                                {!product.is_active && (
                                                    <span className="rounded-full bg-[#EFE6D8] px-2 py-0.5 text-[10px] font-semibold uppercase">
                                                        Nonaktif
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-[#2B1D16]/65">
                                                {product.category?.name} ·{' '}
                                                <span className="font-semibold text-[#1B3B2B] tabular-nums">
                                                    {formatRupiah(product.price)}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {product.track_stock && (
                                                <div className="inline-flex items-center gap-2 rounded-full border border-[#EAE3D9] bg-[#FAF7F2] px-2.5 py-1 text-xs tabular-nums">
                                                    <button
                                                        type="button"
                                                        onClick={() => adjustStock(product.id, -1)}
                                                        disabled={product.stock <= 0}
                                                        aria-label="Kurangi stok"
                                                        className="rounded-full p-1 hover:bg-[#EFE6D8] disabled:opacity-40"
                                                    >
                                                        <Minus className="h-3 w-3" />
                                                    </button>
                                                    <span className="font-semibold">Stok: {product.stock}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => adjustStock(product.id, 1)}
                                                        aria-label="Tambah stok"
                                                        className="rounded-full p-1 hover:bg-[#EFE6D8]"
                                                    >
                                                        <Plus className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => startEditProduct(product)}
                                                className="rounded-full border border-[#EAE3D9] px-3 py-1.5 text-xs font-semibold hover:bg-[#EFE6D8]"
                                            >
                                                Ubah
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => router.delete(`/admin/products/${product.id}`)}
                                                aria-label={`Hapus ${product.name}`}
                                                className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB: CATEGORIES */}
                    {tab === 'categories' && (
                        <div className="grid gap-8 lg:grid-cols-12">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    categoryForm.post('/admin/categories', {
                                        onSuccess: () => categoryForm.reset('name'),
                                    });
                                }}
                                className="space-y-4 rounded-3xl border border-[#EAE3D9] bg-white p-6 lg:col-span-4"
                            >
                                <h2 className="font-serif text-xl font-semibold">Tambah Kategori</h2>
                                <input
                                    type="text"
                                    placeholder="Nama kategori"
                                    value={categoryForm.data.name}
                                    onChange={(e) => categoryForm.setData('name', e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    required
                                />
                                <button
                                    type="submit"
                                    className="w-full rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white"
                                >
                                    Simpan Kategori
                                </button>
                            </form>

                            <div className="space-y-3 lg:col-span-8">
                                {categories.map((cat) => (
                                    <div
                                        key={cat.id}
                                        className="flex items-center justify-between rounded-2xl border border-[#EAE3D9] bg-white p-4"
                                    >
                                        <div>
                                            <p className="font-serif text-lg font-semibold">{cat.name}</p>
                                            <p className="text-xs text-[#2B1D16]/60 tabular-nums">
                                                {cat.products_count} produk
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/admin/categories/${cat.id}`)}
                                            className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB: MODIFIERS */}
                    {tab === 'modifiers' && (
                        <div className="grid gap-8 lg:grid-cols-12">
                            <div className="space-y-6 lg:col-span-5">
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        groupForm.post('/admin/modifier-groups', {
                                            onSuccess: () => groupForm.reset('name'),
                                        });
                                    }}
                                    className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-6"
                                >
                                    <h2 className="font-serif text-xl font-semibold">Tambah Grup Modifier</h2>
                                    <input
                                        type="text"
                                        placeholder="Misal: Level Gula"
                                        value={groupForm.data.name}
                                        onChange={(e) => groupForm.setData('name', e.target.value)}
                                        className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        className="w-full rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white"
                                    >
                                        Tambah Grup
                                    </button>
                                </form>

                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        modifierForm.post('/admin/modifiers', {
                                            onSuccess: () => modifierForm.reset('name', 'price_delta'),
                                        });
                                    }}
                                    className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-6"
                                >
                                    <h2 className="font-serif text-xl font-semibold">Tambah Opsi Modifier</h2>
                                    <select
                                        value={modifierForm.data.modifier_group_id}
                                        onChange={(e) =>
                                            modifierForm.setData('modifier_group_id', Number(e.target.value))
                                        }
                                        className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                        required
                                    >
                                        {modifierGroups.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {g.name}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Nama opsi (misal: Oat Milk)"
                                        value={modifierForm.data.name}
                                        onChange={(e) => modifierForm.setData('name', e.target.value)}
                                        className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                        required
                                    />
                                    <input
                                        type="number"
                                        placeholder="Tambahan harga (Rp)"
                                        value={modifierForm.data.price_delta}
                                        onChange={(e) =>
                                            modifierForm.setData('price_delta', Number(e.target.value))
                                        }
                                        className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                        required
                                    />
                                    <button
                                        type="submit"
                                        className="w-full rounded-full bg-[#C47344] px-5 py-2.5 text-sm font-semibold text-white"
                                    >
                                        Simpan Opsi
                                    </button>
                                </form>
                            </div>

                            <div className="space-y-4 lg:col-span-7">
                                {modifierGroups.map((group) => (
                                    <div
                                        key={group.id}
                                        className="rounded-3xl border border-[#EAE3D9] bg-white p-5"
                                    >
                                        <div className="flex items-center justify-between border-b border-[#EAE3D9] pb-3">
                                            <h3 className="font-serif text-lg font-semibold">{group.name}</h3>
                                            <button
                                                type="button"
                                                onClick={() => router.delete(`/admin/modifier-groups/${group.id}`)}
                                                className="text-xs font-semibold text-red-700"
                                            >
                                                Hapus Grup
                                            </button>
                                        </div>
                                        <div className="mt-3 space-y-2">
                                            {group.modifiers?.map((mod) => (
                                                <div
                                                    key={mod.id}
                                                    className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs"
                                                >
                                                    <span className="font-medium">{mod.name}</span>
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-semibold text-[#1B3B2B] tabular-nums">
                                                            +{formatRupiah(mod.price_delta)}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => router.delete(`/admin/modifiers/${mod.id}`)}
                                                            className="text-red-700"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {/* TAB: VOUCHERS */}
                    {tab === 'vouchers' && (
                        <div className="grid gap-8 lg:grid-cols-12">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    voucherForm.post('/admin/vouchers', {
                                        onSuccess: () => voucherForm.reset('code', 'name'),
                                    });
                                }}
                                className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-6 lg:col-span-5"
                            >
                                <h2 className="font-serif text-xl font-semibold">Tambah Voucher</h2>
                                <input
                                    type="text"
                                    placeholder="Kode (misal: MORNING10)"
                                    value={voucherForm.data.code}
                                    onChange={(e) => voucherForm.setData('code', e.target.value.toUpperCase())}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 font-mono text-sm uppercase"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Nama promo"
                                    value={voucherForm.data.name}
                                    onChange={(e) => voucherForm.setData('name', e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    required
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <select
                                        value={voucherForm.data.discount_type}
                                        onChange={(e) => voucherForm.setData('discount_type', e.target.value)}
                                        className="rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    >
                                        <option value="fixed">Nominal (Rp)</option>
                                        <option value="percent">Persen (%)</option>
                                    </select>
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="Nilai diskon"
                                        value={voucherForm.data.discount_value}
                                        onChange={(e) =>
                                            voucherForm.setData('discount_value', Number(e.target.value))
                                        }
                                        className="rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="Min. belanja (Rp)"
                                        value={voucherForm.data.min_subtotal}
                                        onChange={(e) =>
                                            voucherForm.setData('min_subtotal', Number(e.target.value))
                                        }
                                        className="rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                    />
                                    <input
                                        type="number"
                                        min="1"
                                        placeholder="Kuota (opsional)"
                                        value={voucherForm.data.usage_limit}
                                        onChange={(e) => voucherForm.setData('usage_limit', e.target.value)}
                                        className="rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white"
                                >
                                    Simpan Voucher
                                </button>
                            </form>

                            <div className="space-y-3 lg:col-span-7">
                                {vouchers.map((v) => (
                                    <div
                                        key={v.id}
                                        className="flex items-center justify-between rounded-2xl border border-[#EAE3D9] bg-white p-4"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="rounded-md bg-[#EFE6D8] px-2 py-0.5 font-mono text-xs font-bold text-[#2B1D16]">
                                                    {v.code}
                                                </span>
                                                <span className="text-sm font-semibold">{v.name}</span>
                                            </div>
                                            <p className="mt-1 text-xs text-[#2B1D16]/65 tabular-nums">
                                                {v.discount_type === 'percent'
                                                    ? `${v.discount_value}%`
                                                    : formatRupiah(v.discount_value)}{' '}
                                                · Min {formatRupiah(v.min_subtotal)} · Dipakai {v.used_count}
                                                {v.usage_limit ? `/${v.usage_limit}` : ''}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/admin/vouchers/${v.id}`)}
                                            className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB: ARTICLES */}
                    {tab === 'articles' && (
                        <div className="grid gap-8 lg:grid-cols-12">
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    articleForm.post('/admin/articles', {
                                        onSuccess: () => articleForm.reset('title', 'excerpt', 'body'),
                                    });
                                }}
                                className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-6 lg:col-span-5"
                            >
                                <h2 className="font-serif text-xl font-semibold">Tambah Artikel Jurnal</h2>
                                <input
                                    type="text"
                                    placeholder="Judul artikel"
                                    value={articleForm.data.title}
                                    onChange={(e) => articleForm.setData('title', e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Ringkasan singkat (excerpt)"
                                    value={articleForm.data.excerpt}
                                    onChange={(e) => articleForm.setData('excerpt', e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                />
                                <textarea
                                    rows={4}
                                    placeholder="Isi artikel..."
                                    value={articleForm.data.body}
                                    onChange={(e) => articleForm.setData('body', e.target.value)}
                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                    required
                                />
                                <label className="flex items-center gap-2 text-xs font-medium">
                                    <input
                                        type="checkbox"
                                        checked={articleForm.data.is_published}
                                        onChange={(e) => articleForm.setData('is_published', e.target.checked)}
                                    />
                                    Terbitkan langsung di Landing Page
                                </label>
                                <button
                                    type="submit"
                                    className="w-full rounded-full bg-[#1B3B2B] px-5 py-2.5 text-sm font-semibold text-white"
                                >
                                    Simpan Artikel
                                </button>
                            </form>

                            <div className="space-y-3 lg:col-span-7">
                                {articles.map((art) => (
                                    <div
                                        key={art.id}
                                        className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-4"
                                    >
                                        <div>
                                            <p className="font-serif text-base font-semibold">{art.title}</p>
                                            <p className="mt-1 text-xs text-[#2B1D16]/65">{art.excerpt}</p>
                                            <span className="mt-2 inline-block rounded-full bg-[#EFE6D8] px-2.5 py-0.5 text-[10px] font-semibold">
                                                {art.is_published ? 'Terbit' : 'Draf'}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => router.delete(`/admin/articles/${art.id}`)}
                                            className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* TAB: REVIEWS */}
                    {tab === 'reviews' && (
                        <div className="space-y-3">
                            {reviews.length === 0 ? (
                                <p className="rounded-2xl border border-[#EAE3D9] bg-white p-6 text-center text-sm text-[#2B1D16]/65">
                                    Belum ada ulasan pelanggan.
                                </p>
                            ) : (
                                reviews.map((rev) => (
                                    <div
                                        key={rev.id}
                                        className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {rev.author_name} · {rev.rating}/5
                                            </p>
                                            <p className="mt-1 text-xs text-[#2B1D16]/75">&ldquo;{rev.quote}&rdquo;</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => router.patch(`/admin/reviews/${rev.id}/toggle`)}
                                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                                    rev.is_approved
                                                        ? 'bg-[#1B3B2B] text-white'
                                                        : 'border border-[#EAE3D9] bg-[#FAF7F2]'
                                                }`}
                                            >
                                                {rev.is_approved ? 'Tampil di Landing' : 'Setujui'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => router.delete(`/admin/reviews/${rev.id}`)}
                                                className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}
