import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Coffee, Minus, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog, iconButton, primaryButton, rupiah } from '../ui';
import ProductDrawer from './ProductDrawer';

export default function ProductsPanel({ products, categories, modifierGroups, demoMode }) {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState(null);
    const [editing, setEditing] = useState(undefined); // undefined = tertutup, null = baru
    const [removing, setRemoving] = useState(null);

    const visible = products.filter(
        (p) => (category === null || p.category_id === category) && p.name.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const adjustStock = (id, delta) => router.patch(`/admin/products/${id}/stock`, { delta }, { preserveScroll: true });

    return (
        <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="relative flex-1">
                    <span className="sr-only">Cari produk</span>
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B1D16]/50" aria-hidden="true" />
                    <input type="search" placeholder="Cari produk…" value={query} onChange={(e) => setQuery(e.target.value)}
                        className="min-h-11 w-full rounded-full border border-[#EAE3D9] bg-white pl-11 pr-4 text-base" />
                </label>
                <button type="button" onClick={() => setEditing(null)} disabled={categories.length === 0} className={primaryButton}>
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah produk
                </button>
            </div>

            <div className="mb-5 flex flex-wrap gap-2">
                {[{ id: null, name: 'Semua' }, ...categories].map((c) => (
                    <button key={c.id ?? 'all'} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}
                        className={`min-h-11 rounded-full px-4 text-sm font-medium ${category === c.id ? 'bg-[#2B1D16] text-white' : 'bg-[#EFE6D8] hover:bg-[#EAE3D9]'}`}>
                        {c.name}
                    </button>
                ))}
            </div>

            {visible.length === 0 && (
                <p className="rounded-3xl border border-dashed border-[#EAE3D9] bg-white p-10 text-center text-sm text-[#2B1D16]/65">
                    {products.length === 0 ? 'Belum ada produk.' : 'Tidak ada produk yang cocok.'}
                </p>
            )}

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((p) => (
                    <li key={p.id} className="flex flex-col overflow-hidden rounded-3xl border border-[#EAE3D9] bg-white">
                        <div className="relative flex aspect-[4/3] items-center justify-center bg-[#F1E4CF]">
                            {p.image ? (
                                <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                            ) : (
                                <Coffee className="h-10 w-10 text-[#A85D32]" aria-hidden="true" />
                            )}
                            {(!p.is_active || !p.is_available) && (
                                <span className="absolute left-3 top-3 rounded-full bg-[#2B1D16] px-3 py-1 text-xs font-semibold text-white">
                                    {!p.is_active ? 'Nonaktif' : 'Habis'}
                                </span>
                            )}
                            {p.is_featured && (
                                <span className="absolute right-3 top-3 rounded-full bg-[#FFD98A] px-3 py-1 text-xs font-semibold">Unggulan</span>
                            )}
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                            <p className="text-xs text-[#2B1D16]/60">{p.category?.name}</p>
                            <h3 className="font-serif text-lg font-semibold leading-snug">{p.name}</h3>
                            <p className="mt-1 font-bold tabular-nums text-[#1B3B2B]">{rupiah(p.price)}</p>
                            <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                                {p.track_stock ? (
                                    <div className="flex items-center rounded-full bg-[#FAF7F2] text-sm tabular-nums">
                                        <button type="button" className={iconButton} disabled={p.stock <= 0} onClick={() => adjustStock(p.id, -1)} aria-label={`Kurangi stok ${p.name}`}>
                                            <Minus className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                        <span className={`font-semibold ${p.stock <= 5 ? 'text-[#8F3F22]' : ''}`}>Stok {p.stock}</span>
                                        <button type="button" className={iconButton} onClick={() => adjustStock(p.id, 1)} aria-label={`Tambah stok ${p.name}`}>
                                            <Plus className="h-4 w-4" aria-hidden="true" />
                                        </button>
                                    </div>
                                ) : (
                                    <span />
                                )}
                                <div className="flex">
                                    <button type="button" className={iconButton} onClick={() => setEditing(p)} aria-label={`Ubah ${p.name}`}>
                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <button type="button" className={`${iconButton} text-red-700`} onClick={() => setRemoving(p)} aria-label={`Hapus ${p.name}`}>
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {editing !== undefined && (
                <ProductDrawer product={editing} categories={categories} modifierGroups={modifierGroups}
                    demoMode={demoMode} onClose={() => setEditing(undefined)} />
            )}
            {removing && (
                <ConfirmDialog title="Hapus produk?" message={`"${removing.name}" akan hilang dari menu. Riwayat pesanan tetap tersimpan.`}
                    onCancel={() => setRemoving(null)}
                    onConfirm={() => router.delete(`/admin/products/${removing.id}`, { preserveScroll: true, onFinish: () => setRemoving(null) })} />
            )}
        </>
    );
}
