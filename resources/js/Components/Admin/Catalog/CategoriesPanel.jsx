import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog, Drawer, Field, iconButton, inputClass, primaryButton } from '../ui';

function CategoryDrawer({ category, onClose }) {
    const form = useForm({ name: category?.name ?? '', sort_order: category?.sort_order ?? 0 });
    const options = { preserveScroll: true, onSuccess: onClose };

    return (
        <Drawer title={category ? 'Ubah kategori' : 'Tambah kategori'} onClose={onClose} processing={form.processing}
            onSubmit={() => (category ? form.put(`/admin/categories/${category.id}`, options) : form.post('/admin/categories', options))}>
            <Field label="Nama kategori" error={form.errors.name ?? form.errors.slug}>
                <input className={inputClass} value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} required />
            </Field>
            <Field label="Urutan tampil" hint="Angka kecil tampil lebih dulu" error={form.errors.sort_order}>
                <input type="number" min="0" className={inputClass} value={form.data.sort_order} onChange={(e) => form.setData('sort_order', e.target.value)} />
            </Field>
        </Drawer>
    );
}

export default function CategoriesPanel({ categories }) {
    const [editing, setEditing] = useState(undefined);
    const [removing, setRemoving] = useState(null);

    return (
        <>
            <div className="mb-5 flex justify-end">
                <button type="button" onClick={() => setEditing(null)} className={primaryButton}>
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah kategori
                </button>
            </div>
            <ul className="divide-y divide-[#EAE3D9] rounded-3xl border border-[#EAE3D9] bg-white px-5">
                {categories.map((c) => (
                    <li key={c.id} className="flex items-center gap-2 py-3">
                        <div className="flex-1">
                            <p className="font-serif text-lg font-semibold">{c.name}</p>
                            <p className="text-xs text-[#2B1D16]/60">{c.products_count} produk</p>
                        </div>
                        <button type="button" className={iconButton} onClick={() => setEditing(c)} aria-label={`Ubah ${c.name}`}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button type="button" className={`${iconButton} text-red-700`} disabled={c.products_count > 0}
                            onClick={() => setRemoving(c)} aria-label={`Hapus ${c.name}`}>
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </li>
                ))}
            </ul>
            <p className="mt-3 text-xs text-[#2B1D16]/60">Kategori yang masih punya produk tidak bisa dihapus. Pindahkan produknya dulu.</p>

            {editing !== undefined && <CategoryDrawer category={editing} onClose={() => setEditing(undefined)} />}
            {removing && (
                <ConfirmDialog title="Hapus kategori?" message={`Kategori "${removing.name}" akan dihapus.`} onCancel={() => setRemoving(null)}
                    onConfirm={() => router.delete(`/admin/categories/${removing.id}`, { preserveScroll: true, onFinish: () => setRemoving(null) })} />
            )}
        </>
    );
}
