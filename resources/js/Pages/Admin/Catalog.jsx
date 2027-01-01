import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import AdminLayout from '../../Components/Admin/AdminLayout';
import ProductsPanel from '../../Components/Admin/Catalog/ProductsPanel';
import CategoriesPanel from '../../Components/Admin/Catalog/CategoriesPanel';
import ModifiersPanel from '../../Components/Admin/Catalog/ModifiersPanel';
import VouchersPanel from '../../Components/Admin/Catalog/VouchersPanel';
import ReviewsPanel from '../../Components/Admin/Catalog/ReviewsPanel';

export default function Catalog({ demoMode, categories, products, modifierGroups, vouchers = [], reviews = [] }) {
    const { url } = usePage();
    const urlTab = new URLSearchParams(url.split('?')[1] ?? '').get('tab');
    const [tab, setTab] = useState(urlTab ?? 'products');
    const section = tab === 'vouchers' ? 'Voucher' : tab === 'reviews' ? 'Ulasan' : 'Produk';

    return (
        <AdminLayout title={section} subtitle={section === 'Produk' ? 'Menu, kategori, modifier, dan stok' : undefined}>
            {section === 'Produk' && (
                <div className="mb-6 flex gap-6 border-b border-[#EAE3D9]">
                    {[
                        ['products', 'Produk', products.length],
                        ['categories', 'Kategori', categories.length],
                        ['modifiers', 'Modifier', modifierGroups.length],
                    ].map(([key, label, count]) => (
                        <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}
                            className={`-mb-px min-h-11 border-b-2 text-sm font-semibold ${tab === key ? 'border-[#1B3B2B] text-[#1B3B2B]' : 'border-transparent text-[#2B1D16]/60'}`}>
                            {label} <span className="font-normal tabular-nums">{count}</span>
                        </button>
                    ))}
                </div>
            )}

            {tab === 'products' && <ProductsPanel products={products} categories={categories} modifierGroups={modifierGroups} demoMode={demoMode} />}
            {tab === 'categories' && <CategoriesPanel categories={categories} />}
            {tab === 'modifiers' && <ModifiersPanel modifierGroups={modifierGroups} categories={categories} />}
            {tab === 'vouchers' && <VouchersPanel vouchers={vouchers} />}
            {tab === 'reviews' && <ReviewsPanel reviews={reviews} />}
        </AdminLayout>
    );
}
