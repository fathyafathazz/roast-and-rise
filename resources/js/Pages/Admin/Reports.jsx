import { useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowDownCircle, ArrowUpCircle, Download, LogOut } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function Reports({
    filters,
    summary,
    byPaymentMethod,
    byOrderType,
    pettyCash,
}) {
    const { flash, errors } = usePage().props;
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);

    const pettyForm = useForm({
        type: 'in',
        amount: 50000,
        category: 'operasional',
        description: '',
        entry_date: filters.end_date,
    });

    const applyFilter = (e) => {
        e.preventDefault();
        router.get('/admin/reports', { start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    const submitPetty = (e) => {
        e.preventDefault();
        pettyForm.post('/admin/reports/petty-cash', {
            onSuccess: () => pettyForm.reset('description'),
        });
    };

    return (
        <>
            <Head title="Laporan & Kas Kecil" />

            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                        <div>
                            <p className="font-serif text-xl font-bold tracking-tight">
                                ROAST <span className="text-[#C47344]">&amp;</span> RISE · Laporan
                            </p>
                            <p className="text-xs text-[#2B1D16]/65">
                                Rekap Penjualan WIB, Komisi Ojol &amp; Kas Kecil
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/admin"
                                className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                            >
                                Katalog Admin
                            </Link>
                            <Link
                                href="/pos"
                                className="rounded-full border border-[#EAE3D9] px-4 py-2 text-xs font-semibold hover:bg-[#EFE6D8]"
                            >
                                POS Kasir
                            </Link>
                            <button
                                type="button"
                                onClick={() => router.post('/logout')}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white"
                            >
                                <LogOut className="h-3.5 w-3.5" />
                                Keluar
                            </button>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div className="rounded-2xl border border-[#1B3B2B]/20 bg-[#1B3B2B]/10 px-4 py-3 text-xs font-medium text-[#1B3B2B]">
                            {flash.success}
                        </div>
                    )}

                    {/* Filter & Export */}
                    <form
                        onSubmit={applyFilter}
                        className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-[#EAE3D9] bg-white p-5"
                    >
                        <div className="flex flex-wrap items-end gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-[#2B1D16]/70">
                                    Dari Tanggal (WIB)
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="mt-1 rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-[#2B1D16]/70">
                                    Sampai Tanggal (WIB)
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="mt-1 rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                />
                            </div>
                            <button
                                type="submit"
                                className="rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white"
                            >
                                Terapkan
                            </button>
                        </div>

                        <a
                            href={`/admin/reports/export?start_date=${startDate}&end_date=${endDate}`}
                            className="inline-flex items-center gap-2 rounded-full border border-[#EAE3D9] bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold hover:bg-[#EFE6D8]"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Ekspor CSV
                        </a>
                    </form>

                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {[
                            {
                                label: 'Omzet Kotor',
                                value: formatRupiah(summary.gross_sales),
                                sub: `${summary.paid_orders_count} order lunas`,
                            },
                            {
                                label: 'Omzet Bersih',
                                value: formatRupiah(summary.net_sales),
                                sub: 'Setelah diskon & poin',
                            },
                            {
                                label: 'Diskon Voucher + Poin',
                                value: formatRupiah(summary.total_discount),
                                sub: `Voucher ${formatRupiah(summary.voucher_discount_total)}`,
                            },
                            {
                                label: 'Komisi Ojol (Terpisah)',
                                value: formatRupiah(summary.ojol_commission_total),
                                sub: `${summary.ojol_orders_count} order ojol`,
                            },
                            {
                                label: 'Saldo Kas Kecil',
                                value: formatRupiah(pettyCash.current_balance),
                                sub: `Masuk ${formatRupiah(pettyCash.in_total)}`,
                            },
                        ].map((card) => (
                            <div
                                key={card.label}
                                className="rounded-2xl border border-[#EAE3D9] bg-white p-4"
                            >
                                <p className="text-xs font-medium text-[#2B1D16]/65">{card.label}</p>
                                <p className="mt-1.5 font-sans text-xl font-bold text-[#1B3B2B] tabular-nums">
                                    {card.value}
                                </p>
                                <p className="mt-1 text-[11px] text-[#2B1D16]/60 tabular-nums">
                                    {card.sub}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Breakdown Tables */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
                            <h2 className="font-serif text-lg font-semibold">Rincian Metode Bayar</h2>
                            <div className="mt-3 space-y-2 text-xs">
                                {byPaymentMethod.length === 0 ? (
                                    <p className="text-[#2B1D16]/60">Belum ada transaksi lunas.</p>
                                ) : (
                                    byPaymentMethod.map((row) => (
                                        <div
                                            key={row.method}
                                            className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-3.5 py-2.5"
                                        >
                                            <span className="font-semibold uppercase">{row.method}</span>
                                            <span className="tabular-nums">
                                                {row.count}x · <strong>{formatRupiah(row.total)}</strong>
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
                            <h2 className="font-serif text-lg font-semibold">Rincian Tipe Order</h2>
                            <div className="mt-3 space-y-2 text-xs">
                                {byOrderType.length === 0 ? (
                                    <p className="text-[#2B1D16]/60">Belum ada transaksi lunas.</p>
                                ) : (
                                    byOrderType.map((row) => (
                                        <div
                                            key={row.type}
                                            className="flex items-center justify-between rounded-xl bg-[#FAF7F2] px-3.5 py-2.5"
                                        >
                                            <span className="font-semibold uppercase">{row.type}</span>
                                            <span className="tabular-nums">
                                                {row.count}x · <strong>{formatRupiah(row.total)}</strong>
                                            </span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Petty Cash */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        <form
                            onSubmit={submitPetty}
                            className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-5 lg:col-span-5"
                        >
                            <h2 className="font-serif text-lg font-semibold">Catat Kas Kecil</h2>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <button
                                    type="button"
                                    onClick={() => pettyForm.setData('type', 'in')}
                                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 font-semibold ${
                                        pettyForm.data.type === 'in'
                                            ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white'
                                            : 'border-[#EAE3D9] bg-[#FAF7F2]'
                                    }`}
                                >
                                    <ArrowDownCircle className="h-3.5 w-3.5" />
                                    Pemasukan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => pettyForm.setData('type', 'out')}
                                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 font-semibold ${
                                        pettyForm.data.type === 'out'
                                            ? 'border-[#C47344] bg-[#C47344] text-white'
                                            : 'border-[#EAE3D9] bg-[#FAF7F2]'
                                    }`}
                                >
                                    <ArrowUpCircle className="h-3.5 w-3.5" />
                                    Pengeluaran
                                </button>
                            </div>

                            <input
                                type="number"
                                min="1"
                                placeholder="Nominal (Rp)"
                                value={pettyForm.data.amount}
                                onChange={(e) => pettyForm.setData('amount', Number(e.target.value))}
                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm tabular-nums"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Kategori (misal: bahan_baku, operasional)"
                                value={pettyForm.data.category}
                                onChange={(e) => pettyForm.setData('category', e.target.value)}
                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                            />
                            <input
                                type="text"
                                placeholder="Keterangan transaksi"
                                value={pettyForm.data.description}
                                onChange={(e) => pettyForm.setData('description', e.target.value)}
                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                required
                            />

                            {errors?.amount && (
                                <p className="text-xs font-medium text-red-700">{errors.amount}</p>
                            )}

                            <button
                                type="submit"
                                disabled={pettyForm.processing}
                                className="w-full rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white"
                            >
                                Simpan Catatan Kas
                            </button>
                        </form>

                        <div className="rounded-3xl border border-[#EAE3D9] bg-white p-5 lg:col-span-7">
                            <h2 className="font-serif text-lg font-semibold">Mutasi Kas Kecil</h2>
                            <div className="mt-3 space-y-2.5 text-xs">
                                {pettyCash.entries.length === 0 ? (
                                    <p className="text-[#2B1D16]/60">Belum ada mutasi kas kecil pada rentang ini.</p>
                                ) : (
                                    pettyCash.entries.map((entry) => (
                                        <div
                                            key={entry.id}
                                            className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF7F2] px-3.5 py-2.5"
                                        >
                                            <div>
                                                <p className="font-semibold text-[#2B1D16]">
                                                    {entry.description}
                                                </p>
                                                <p className="text-[11px] text-[#2B1D16]/60">
                                                    {entry.category} · {entry.actor?.name ?? 'Admin'}
                                                </p>
                                            </div>
                                            <div className="text-right tabular-nums">
                                                <p
                                                    className={`font-bold ${
                                                        entry.type === 'in'
                                                            ? 'text-[#1B3B2B]'
                                                            : 'text-[#C47344]'
                                                    }`}
                                                >
                                                    {entry.type === 'in' ? '+' : '-'}
                                                    {formatRupiah(entry.amount)}
                                                </p>
                                                <p className="text-[10px] text-[#2B1D16]/60">
                                                    Saldo: {formatRupiah(entry.balance_after)}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
