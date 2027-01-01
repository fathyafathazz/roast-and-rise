import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import { ConfirmDialog, DatePicker, Drawer, Field, Select, Toggle, formatDate, iconButton, inputClass, primaryButton, rupiah, todayWib } from '../ui';

const wibDate = (value) => (value ? new Date(value).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }) : '');

function status(v) {
    if (!v.is_active) return ['Nonaktif', 'bg-[#EFE6D8]'];
    if (v.expires_at && new Date(v.expires_at) < new Date()) return ['Kedaluwarsa', 'bg-[#F8E1D0] text-[#8F3F22]'];
    if (v.usage_limit && v.used_count >= v.usage_limit) return ['Kuota habis', 'bg-[#F8E1D0] text-[#8F3F22]'];
    if (v.starts_at && wibDate(v.starts_at) > todayWib()) return ['Terjadwal', 'bg-[#FFD98A]'];
    return ['Aktif', 'bg-[#E3EADB] text-[#1B3B2B]'];
}

function VoucherDrawer({ voucher, onClose }) {
    const form = useForm({
        code: voucher?.code ?? '',
        name: voucher?.name ?? '',
        discount_type: voucher?.discount_type ?? 'fixed',
        discount_value: voucher?.discount_value ?? '',
        min_subtotal: voucher?.min_subtotal ?? 0,
        max_discount: voucher?.max_discount ?? '',
        usage_limit: voucher?.usage_limit ?? '',
        starts_at: wibDate(voucher?.starts_at),
        expires_at: wibDate(voucher?.expires_at),
        is_active: voucher?.is_active ?? true,
    });
    const { data, setData, errors } = form;
    const percent = data.discount_type === 'percent';
    const options = { preserveScroll: true, onSuccess: onClose };
    const number = (key, label, extra = {}) => (
        <Field label={label} error={errors[key]}>
            <input type="number" className={inputClass} value={data[key]} onChange={(e) => setData(key, e.target.value)} {...extra} />
        </Field>
    );

    return (
        <Drawer title={voucher ? 'Ubah voucher' : 'Tambah voucher'} onClose={onClose} processing={form.processing}
            onSubmit={() => (voucher ? form.put(`/admin/vouchers/${voucher.id}`, options) : form.post('/admin/vouchers', options))}>
            <Field label="Kode" hint="Huruf, angka, - atau _" error={errors.code}>
                <input className={`${inputClass} font-mono uppercase`} value={data.code} onChange={(e) => setData('code', e.target.value.toUpperCase())} required />
            </Field>
            <Field label="Nama promo" error={errors.name}>
                <input className={inputClass} value={data.name} onChange={(e) => setData('name', e.target.value)} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
                <Select label="Jenis diskon" value={data.discount_type} error={errors.discount_type}
                    options={[{ value: 'fixed', label: 'Nominal (Rp)' }, { value: 'percent', label: 'Persen (%)' }]}
                    onChange={(v) => setData('discount_type', v)} />
                {number('discount_value', percent ? 'Besar diskon (%)' : 'Besar diskon (Rp)', { min: 1, max: percent ? 100 : undefined, required: true })}
                {number('min_subtotal', 'Minimal belanja', { min: 0 })}
                {percent && number('max_discount', 'Maks. potongan', { min: 1, placeholder: 'Tanpa batas' })}
                {number('usage_limit', 'Kuota pemakaian', { min: 1, placeholder: 'Tanpa batas' })}
            </div>
            <div className="grid grid-cols-2 gap-3">
                <DatePicker label="Mulai" value={data.starts_at} onChange={(v) => setData('starts_at', v)} error={errors.starts_at} placeholder="Sekarang" clearable />
                <DatePicker label="Berakhir" value={data.expires_at} onChange={(v) => setData('expires_at', v)} error={errors.expires_at} placeholder="Tanpa batas" clearable />
            </div>
            <div className="rounded-2xl border border-[#EAE3D9] px-4">
                <Toggle label="Aktif" checked={data.is_active} onChange={(v) => setData('is_active', v)} />
            </div>
        </Drawer>
    );
}

export default function VouchersPanel({ vouchers }) {
    const [editing, setEditing] = useState(undefined);
    const [removing, setRemoving] = useState(null);

    return (
        <>
            <div className="mb-5 flex justify-end">
                <button type="button" onClick={() => setEditing(null)} className={primaryButton}>
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah voucher
                </button>
            </div>

            {vouchers.length === 0 && (
                <p className="rounded-3xl border border-dashed border-[#EAE3D9] bg-white p-10 text-center text-sm text-[#2B1D16]/65">Belum ada voucher.</p>
            )}

            <ul className="grid gap-4 lg:grid-cols-2">
                {vouchers.map((v) => {
                    const [label, tone] = status(v);
                    return (
                        <li key={v.id} className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
                            <div className="flex items-start gap-4">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F1E4CF]">
                                    <Ticket className="h-5 w-5 text-[#8F3F22]" aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-serif text-2xl font-semibold leading-tight">
                                        {v.discount_type === 'percent' ? `${v.discount_value}%` : rupiah(v.discount_value)}
                                    </p>
                                    <p className="truncate text-sm">{v.name}</p>
                                </div>
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{label}</span>
                            </div>
                            <p className="mt-4 text-xs text-[#2B1D16]/65">
                                Min. {rupiah(v.min_subtotal)}
                                {v.max_discount ? ` · maks. ${rupiah(v.max_discount)}` : ''} · dipakai {v.used_count}
                                {v.usage_limit ? ` dari ${v.usage_limit}` : ''} ·{' '}
                                {v.expires_at ? `sampai ${formatDate(wibDate(v.expires_at))}` : 'tanpa batas waktu'}
                            </p>
                            <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#EAE3D9] pt-3">
                                <span className="rounded-lg bg-[#FAF7F2] px-3 py-1.5 font-mono text-sm font-bold">{v.code}</span>
                                <div className="flex">
                                    <button type="button" className={iconButton} onClick={() => setEditing(v)} aria-label={`Ubah ${v.code}`}>
                                        <Pencil className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                    <button type="button" className={`${iconButton} text-red-700`} onClick={() => setRemoving(v)} aria-label={`Hapus ${v.code}`}>
                                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {editing !== undefined && <VoucherDrawer voucher={editing} onClose={() => setEditing(undefined)} />}
            {removing && (
                <ConfirmDialog title="Hapus voucher?" message={`Kode ${removing.code} tidak bisa dipakai lagi. Riwayat pesanan tetap tersimpan.`}
                    onCancel={() => setRemoving(null)}
                    onConfirm={() => router.delete(`/admin/vouchers/${removing.id}`, { preserveScroll: true, onFinish: () => setRemoving(null) })} />
            )}
        </>
    );
}
