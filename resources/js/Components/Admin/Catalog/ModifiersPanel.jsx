import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog, Drawer, Field, Toggle, ghostButton, iconButton, inputClass, primaryButton, rupiah } from '../ui';

function GroupDrawer({ group, categories, onClose }) {
    const form = useForm({
        name: group?.name ?? '',
        is_required: group?.is_required ?? false,
        min_select: group?.min_select ?? 0,
        max_select: group?.max_select ?? 1,
        category_ids: group?.categories?.map((c) => c.id) ?? [],
    });
    const { data, setData, errors } = form;
    const options = { preserveScroll: true, onSuccess: onClose };

    return (
        <Drawer title={group ? 'Ubah grup' : 'Tambah grup'} onClose={onClose} processing={form.processing}
            onSubmit={() => (group ? form.put(`/admin/modifier-groups/${group.id}`, options) : form.post('/admin/modifier-groups', options))}>
            <Field label="Nama grup" hint="Misal: Pilihan Susu, Level Gula" error={errors.name}>
                <input className={inputClass} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
            </Field>
            <fieldset>
                <legend className="text-sm font-semibold">Berlaku untuk kategori</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                    {categories.map((c) => {
                        const on = data.category_ids.includes(c.id);
                        return (
                            <button key={c.id} type="button" aria-pressed={on}
                                onClick={() => setData('category_ids', on ? data.category_ids.filter((x) => x !== c.id) : [...data.category_ids, c.id])}
                                className={`min-h-11 rounded-full border px-4 text-sm font-medium ${on ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white' : 'border-[#EAE3D9] bg-[#FAF7F2]'}`}>
                                {c.name}
                            </button>
                        );
                    })}
                </div>
                <p className="mt-1.5 text-xs text-[#2B1D16]/60">Kalau tidak ada yang dipilih, berlaku untuk semua kategori.</p>
            </fieldset>
            <Toggle label="Wajib dipilih pembeli" checked={data.is_required} onChange={(v) => setData('is_required', v)} />
            <div className="grid grid-cols-2 gap-3">
                <Field label="Minimal pilihan" error={errors.min_select}>
                    <input type="number" min="0" className={inputClass} value={data.min_select} onChange={(e) => setData('min_select', e.target.value)} required />
                </Field>
                <Field label="Maksimal pilihan" error={errors.max_select}>
                    <input type="number" min="1" className={inputClass} value={data.max_select} onChange={(e) => setData('max_select', e.target.value)} required />
                </Field>
            </div>
        </Drawer>
    );
}

function OptionDrawer({ groupId, option, onClose }) {
    const form = useForm({
        modifier_group_id: groupId,
        name: option?.name ?? '',
        price_delta: option?.price_delta ?? 0,
        is_available: option?.is_available ?? true,
    });
    const { data, setData, errors } = form;
    const options = { preserveScroll: true, onSuccess: onClose };

    return (
        <Drawer title={option ? 'Ubah opsi' : 'Tambah opsi'} onClose={onClose} processing={form.processing}
            onSubmit={() => (option ? form.put(`/admin/modifiers/${option.id}`, options) : form.post('/admin/modifiers', options))}>
            <Field label="Nama opsi" hint="Misal: Oat Milk" error={errors.name}>
                <input className={inputClass} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
            </Field>
            <Field label="Tambahan harga (Rp)" error={errors.price_delta}>
                <input type="number" className={inputClass} value={data.price_delta} onChange={(e) => setData('price_delta', e.target.value)} required />
            </Field>
            <Toggle label="Tersedia" checked={data.is_available} onChange={(v) => setData('is_available', v)} />
        </Drawer>
    );
}

export default function ModifiersPanel({ modifierGroups, categories }) {
    const [groupForm, setGroupForm] = useState(undefined);
    const [optionForm, setOptionForm] = useState(null);
    const [removing, setRemoving] = useState(null);

    return (
        <>
            <div className="mb-5 flex justify-end">
                <button type="button" onClick={() => setGroupForm(null)} className={primaryButton}>
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah grup
                </button>
            </div>

            <div className="grid items-start gap-4 lg:grid-cols-2">
                {modifierGroups.map((g) => (
                    <section key={g.id} className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
                        <div className="flex items-center gap-1">
                            <div className="flex-1">
                                <h2 className="font-serif text-lg font-semibold">{g.name}</h2>
                                <p className="text-xs text-[#2B1D16]/60">{g.is_required ? 'Wajib' : 'Opsional'} · maksimal {g.max_select} · {g.categories?.length ? g.categories.map((c) => c.name).join(', ') : 'Semua kategori'}</p>
                            </div>
                            <button type="button" className={iconButton} onClick={() => setGroupForm(g)} aria-label={`Ubah grup ${g.name}`}>
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button type="button" className={`${iconButton} text-red-700`} aria-label={`Hapus grup ${g.name}`}
                                onClick={() => setRemoving({ url: `/admin/modifier-groups/${g.id}`, message: `Grup "${g.name}" beserta semua opsinya akan dihapus.` })}>
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                        <ul className="my-3 divide-y divide-[#EAE3D9] border-y border-[#EAE3D9]">
                            {g.modifiers?.map((m) => (
                                <li key={m.id} className="flex items-center gap-1 text-sm">
                                    <span className="flex-1 font-medium">
                                        {m.name}
                                        {!m.is_available && <span className="ml-2 text-xs text-[#8F3F22]">Habis</span>}
                                    </span>
                                    <span className="mr-2 tabular-nums">{m.price_delta >= 0 ? '+' : ''}{rupiah(m.price_delta)}</span>
                                    <button type="button" className={iconButton} onClick={() => setOptionForm({ groupId: g.id, option: m })} aria-label={`Ubah ${m.name}`}>
                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <button type="button" className={`${iconButton} text-red-700`} aria-label={`Hapus ${m.name}`}
                                        onClick={() => setRemoving({ url: `/admin/modifiers/${m.id}`, message: `Opsi "${m.name}" akan dihapus.` })}>
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <button type="button" className={ghostButton} onClick={() => setOptionForm({ groupId: g.id, option: null })}>
                            <Plus className="h-4 w-4" aria-hidden="true" /> Tambah opsi
                        </button>
                    </section>
                ))}
            </div>

            {groupForm !== undefined && <GroupDrawer group={groupForm} categories={categories} onClose={() => setGroupForm(undefined)} />}
            {optionForm && <OptionDrawer {...optionForm} onClose={() => setOptionForm(null)} />}
            {removing && (
                <ConfirmDialog title="Hapus?" message={removing.message} onCancel={() => setRemoving(null)}
                    onConfirm={() => router.delete(removing.url, { preserveScroll: true, onFinish: () => setRemoving(null) })} />
            )}
        </>
    );
}
