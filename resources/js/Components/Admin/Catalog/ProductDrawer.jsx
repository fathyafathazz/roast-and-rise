import { useForm } from '@inertiajs/react';
import { Drawer, Field, Select, Toggle, inputClass } from '../ui';
import PhotoUpload from './PhotoUpload';

export default function ProductDrawer({ product, categories, modifierGroups, demoMode, onClose }) {
    const form = useForm({
        category_id: product?.category_id ?? categories[0]?.id ?? '',
        name: product?.name ?? '',
        price: product?.price ?? '',
        description: product?.description ?? '',
        image: product?.image ?? '',
        image_file: null,
        is_active: product?.is_active ?? true,
        is_available: product?.is_available ?? true,
        is_featured: product?.is_featured ?? false,
        track_stock: product?.track_stock ?? false,
        stock: product?.stock ?? 0,
        modifier_group_ids: product?.modifier_groups?.map((g) => g.id) ?? [],
    });
    const { data, setData, errors } = form;

    const groups = modifierGroups.filter((g) => !g.categories?.length || g.categories.some((c) => c.id === data.category_id));

    const submit = () => {
        // Buang grup yang tidak berlaku kalau kategorinya diganti.
        form.transform((values) => ({
            ...values,
            modifier_group_ids: values.modifier_group_ids.filter((id) => groups.some((g) => g.id === id)),
            ...(product && values.image_file ? { _method: 'put' } : {}),
        }));
        const options = { preserveScroll: true, onSuccess: onClose };

        if (!product) {
            form.post('/admin/products', options);
        } else if (data.image_file) {
            // File tidak bisa dikirim lewat PUT multipart, jadi pakai POST + _method.
            form.post(`/admin/products/${product.id}`, { ...options, forceFormData: true });
        } else {
            form.put(`/admin/products/${product.id}`, options);
        }
    };

    const toggleGroup = (id) =>
        setData(
            'modifier_group_ids',
            data.modifier_group_ids.includes(id) ? data.modifier_group_ids.filter((x) => x !== id) : [...data.modifier_group_ids, id],
        );

    return (
        <Drawer title={product ? 'Ubah produk' : 'Tambah produk'} onClose={onClose} onSubmit={submit} processing={form.processing}>
            <Field label="Nama produk" error={errors.name ?? errors.slug}>
                <input className={inputClass} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
                <Select label="Kategori" error={errors.category_id} value={data.category_id}
                    options={categories.map((c) => ({ value: c.id, label: c.name }))}
                    onChange={(v) => setData('category_id', v)} />
                <Field label="Harga (Rp)" error={errors.price}>
                    <input type="number" min="0" className={inputClass} value={data.price} onChange={(e) => setData('price', e.target.value)} required />
                </Field>
            </div>
            <Field label={data.is_featured ? 'Deskripsi (wajib)' : 'Deskripsi'} error={errors.description}>
                <textarea rows="3" className={`${inputClass} py-2.5`} value={data.description} onChange={(e) => setData('description', e.target.value)} required={data.is_featured} />
            </Field>

            <PhotoUpload
                currentImage={data.image}
                file={data.image_file}
                disabled={demoMode}
                error={errors.image_file}
                onSelect={(file) => setData('image_file', file)}
                onRemove={() => setData((values) => ({ ...values, image: '', image_file: null }))}
            />

            <div className="divide-y divide-[#EAE3D9] rounded-2xl border border-[#EAE3D9] px-4">
                <Toggle label="Aktif (tampil di menu)" checked={data.is_active} onChange={(v) => setData('is_active', v)} />
                <Toggle label="Tersedia" checked={data.is_available} onChange={(v) => setData('is_available', v)} />
                <Toggle label="Unggulan (tampil di landing page)" checked={data.is_featured} onChange={(v) => setData('is_featured', v)} />
                <Toggle label="Lacak stok" checked={data.track_stock} onChange={(v) => setData('track_stock', v)} />
            </div>

            {errors.is_featured && <p role="alert" className="text-xs font-medium text-red-700">{errors.is_featured}</p>}

            {data.track_stock && (
                <Field label="Jumlah stok" error={errors.stock}>
                    <input type="number" min="0" className={inputClass} value={data.stock} onChange={(e) => setData('stock', e.target.value)} required />
                </Field>
            )}

            {groups.length > 0 && (
                <fieldset>
                    <legend className="text-sm font-semibold">Grup modifier</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {groups.map((g) => {
                            const on = data.modifier_group_ids.includes(g.id);
                            return (
                                <button key={g.id} type="button" aria-pressed={on} onClick={() => toggleGroup(g.id)}
                                    className={`min-h-11 rounded-full border px-4 text-sm font-medium ${on ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white' : 'border-[#EAE3D9] bg-[#FAF7F2]'}`}>
                                    {g.name}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
            )}
        </Drawer>
    );
}
