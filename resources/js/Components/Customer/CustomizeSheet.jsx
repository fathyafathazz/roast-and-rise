import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function CustomizeSheet({ product, onClose, onAddToCart }) {
    const [selectedIds, setSelectedIds] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!product) {
            return;
        }

        const defaults = [];
        product.modifier_groups?.forEach((group) => {
            const minRequired = group.is_required ? Math.max(1, group.min_select) : group.min_select;
            if (minRequired > 0 && group.modifiers?.length > 0) {
                group.modifiers.slice(0, minRequired).forEach((mod) => defaults.push(mod.id));
            }
        });

        setSelectedIds(defaults);
        setQuantity(1);
        setNotes('');
        setError('');
    }, [product]);

    const allModifiers = useMemo(() => {
        if (!product) {
            return [];
        }
        return product.modifier_groups?.flatMap((g) => g.modifiers ?? []) ?? [];
    }, [product]);

    if (!product) {
        return null;
    }

    const toggleModifier = (group, modifierId) => {
        setError('');
        const groupModIds = new Set((group.modifiers ?? []).map((m) => m.id));
        const currentInGroup = selectedIds.filter((id) => groupModIds.has(id));
        const isSelected = currentInGroup.includes(modifierId);

        if (isSelected) {
            setSelectedIds((prev) => prev.filter((id) => id !== modifierId));
            return;
        }

        if (group.max_select === 1) {
            setSelectedIds((prev) => [...prev.filter((id) => !groupModIds.has(id)), modifierId]);
            return;
        }

        if (currentInGroup.length >= group.max_select) {
            setError(`Maksimal ${group.max_select} pilihan untuk ${group.name}.`);
            return;
        }

        setSelectedIds((prev) => [...prev, modifierId]);
    };

    const selectedModifiers = allModifiers.filter((m) => selectedIds.includes(m.id));
    const modifierSum = selectedModifiers.reduce((sum, m) => sum + m.price_delta, 0);
    const unitTotal = product.price + modifierSum;
    const total = unitTotal * quantity;
    const maxStock = product.track_stock ? product.stock : 50;

    const handleAdd = () => {
        for (const group of product.modifier_groups ?? []) {
            const groupModIds = new Set((group.modifiers ?? []).map((m) => m.id));
            const count = selectedIds.filter((id) => groupModIds.has(id)).length;
            const minRequired = group.is_required ? Math.max(1, group.min_select) : group.min_select;

            if (count < minRequired || count > group.max_select) {
                setError(`Pilih ${minRequired} hingga ${group.max_select} opsi untuk ${group.name}.`);
                return;
            }
        }

        onAddToCart({
            product,
            quantity,
            notes: notes.trim(),
            modifier_ids: selectedIds,
            modifiers: selectedModifiers,
            unit_total: unitTotal,
        });
        onClose();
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
                className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#EAE3D9] bg-[#FAF7F2] sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-3xl"
            >
                <div className="relative bg-[#EFE6D8] px-5 pt-5 pb-4">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup kustomisasi"
                        className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#2B1D16]"
                    >
                        <X className="h-4 w-4" />
                    </button>

                    <div className="flex items-center gap-4 pr-8">
                        <img
                            src={product.image || '/images/assets/showcase_caramel_latte.webp'}
                            alt={product.name}
                            className="h-20 w-20 rounded-2xl border border-[#EAE3D9] bg-white object-cover"
                        />
                        <div>
                            <h3 className="font-serif text-xl font-semibold text-[#2B1D16]">
                                {product.name}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#2B1D16]/70 line-clamp-2">
                                {product.description}
                            </p>
                            <p className="mt-1.5 font-sans text-sm font-bold text-[#1B3B2B] tabular-nums">
                                {formatRupiah(product.price)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="space-y-5 p-5">
                    {product.modifier_groups?.map((group) => {
                        const minRequired = group.is_required ? Math.max(1, group.min_select) : group.min_select;
                        return (
                            <div key={group.id} className="rounded-2xl border border-[#EAE3D9] bg-white p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold text-[#2B1D16]">{group.name}</p>
                                    <span className="text-[11px] font-medium text-[#C47344]">
                                        {minRequired > 0
                                            ? `Wajib · pilih ${minRequired}${group.max_select > minRequired ? `–${group.max_select}` : ''}`
                                            : `Opsional · maks ${group.max_select}`}
                                    </span>
                                </div>

                                <div className="mt-3 space-y-2">
                                    {group.modifiers?.map((mod) => {
                                        const active = selectedIds.includes(mod.id);
                                        return (
                                            <button
                                                key={mod.id}
                                                type="button"
                                                onClick={() => toggleModifier(group, mod.id)}
                                                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs ${
                                                    active
                                                        ? 'border-[#1B3B2B] bg-[#1B3B2B]/5 font-semibold text-[#1B3B2B]'
                                                        : 'border-[#EAE3D9] bg-[#FAF7F2] text-[#2B1D16]'
                                                }`}
                                            >
                                                <span>{mod.name}</span>
                                                <span className="tabular-nums">
                                                    {mod.price_delta >= 0
                                                        ? `+${formatRupiah(mod.price_delta)}`
                                                        : formatRupiah(mod.price_delta)}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        );
                    })}

                    <div>
                        <label className="text-xs font-semibold text-[#2B1D16]/75">
                            Catatan Barista / Bakery (opsional)
                        </label>
                        <input
                            type="text"
                            maxLength={200}
                            placeholder="Misal: sedikit es, panaskan croissant..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-[#EAE3D9] bg-white px-3.5 py-2.5 text-sm"
                        />
                    </div>

                    {error && (
                        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                            {error}
                        </p>
                    )}

                    <div className="flex items-center justify-between gap-3 border-t border-[#EAE3D9] pt-4">
                        <div className="inline-flex items-center gap-3 rounded-full border border-[#EAE3D9] bg-white px-3 py-1.5 tabular-nums">
                            <button
                                type="button"
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                aria-label="Kurangi jumlah"
                                className="p-1"
                            >
                                <Minus className="h-4 w-4" />
                            </button>
                            <span className="min-w-5 text-center text-sm font-bold">{quantity}</span>
                            <button
                                type="button"
                                onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                                aria-label="Tambah jumlah"
                                className="p-1"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={handleAdd}
                            className="flex-1 rounded-full bg-[#1B3B2B] px-5 py-3 text-sm font-semibold text-white tabular-nums hover:bg-[#2B1D16]"
                        >
                            Tambah · {formatRupiah(total)}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
