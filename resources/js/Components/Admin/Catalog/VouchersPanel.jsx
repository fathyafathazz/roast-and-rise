import { useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { Select, rupiah as formatRupiah } from '../ui';

export default function VouchersPanel({ vouchers }) {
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

    return (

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
                                    <Select
                                        label={<span className="sr-only">Jenis diskon</span>}
                                        value={voucherForm.data.discount_type}
                                        options={[{ value: 'fixed', label: 'Nominal (Rp)' }, { value: 'percent', label: 'Persen (%)' }]}
                                        onChange={(v) => voucherForm.setData('discount_type', v)}
                                    />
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
                                            onClick={() => window.confirm(`Hapus voucher ${v.code}?`) && router.delete(`/admin/vouchers/${v.id}`)}
                                            className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700 hover:bg-red-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
    );
}
