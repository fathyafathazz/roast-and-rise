import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { ArrowDownCircle, ArrowUpCircle, Download, Plus } from 'lucide-react';
import AdminLayout from '../../Components/Admin/AdminLayout';
import { DatePicker, Drawer, Field, formatDate, ghostButton, inputClass, primaryButton, rupiah, todayWib } from '../../Components/Admin/ui';

const METHOD = { cash: 'Tunai', qris_manual: 'QRIS', transfer_manual: 'Transfer', doku: 'DOKU' };
const TYPE = { takeaway: 'Bawa pulang', dine_in: 'Makan di tempat', delivery: 'Dijemput Kurir', ojol: 'Ojek online' };

const daysAgo = (n) => {
    const date = new Date(`${todayWib()}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - n);
    return date.toISOString().slice(0, 10);
};

const presets = () => [
    ['Hari ini', todayWib(), todayWib()],
    ['7 hari', daysAgo(6), todayWib()],
    ['30 hari', daysAgo(29), todayWib()],
    ['Bulan ini', `${todayWib().slice(0, 7)}-01`, todayWib()],
];

const Card = ({ title, hint, className = '', children }) => (
    <section className={`rounded-3xl border border-[#EAE3D9] bg-white p-5 sm:p-6 ${className}`}>
        <h2 className="font-serif text-lg font-semibold">{title}</h2>
        {hint && <p className="text-xs text-[#2B1D16]/60">{hint}</p>}
        <div className="mt-4">{children}</div>
    </section>
);

function Line({ label, value, strong }) {
    return (
        <div className={`flex justify-between gap-4 py-2 ${strong ? 'border-t border-[#EAE3D9] font-bold' : ''}`}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
        </div>
    );
}

function Breakdown({ rows, labels, nameKey }) {
    const total = rows.reduce((sum, row) => sum + row.total, 0);
    if (rows.length === 0) return <p className="text-sm text-[#2B1D16]/60">Belum ada transaksi lunas.</p>;

    return (
        <ul className="space-y-4">
            {rows.map((row) => (
                <li key={row[nameKey]} className="text-sm">
                    <div className="flex justify-between gap-3">
                        <span className="font-medium">{labels[row[nameKey]] ?? row[nameKey]} · {row.count}x</span>
                        <span className="tabular-nums">{rupiah(row.total)}</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-[#EFE6D8]">
                        <div className="h-2 rounded-full bg-[#1B3B2B]" style={{ width: `${total ? (row.total / total) * 100 : 0}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}

function CashDrawer({ defaultDate, onClose }) {
    const form = useForm({ type: 'out', amount: '', category: 'operasional', description: '', entry_date: defaultDate });
    const { data, setData, errors } = form;

    return (
        <Drawer title="Catat kas kecil" onClose={onClose} processing={form.processing}
            onSubmit={() => form.post('/admin/reports/petty-cash', { preserveScroll: true, onSuccess: onClose })}>
            <div className="grid grid-cols-2 gap-2">
                {[['out', 'Pengeluaran', ArrowUpCircle], ['in', 'Pemasukan', ArrowDownCircle]].map(([type, label, Icon]) => (
                    <button key={type} type="button" aria-pressed={data.type === type} onClick={() => setData('type', type)}
                        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold ${data.type === type ? 'border-[#1B3B2B] bg-[#1B3B2B] text-white' : 'border-[#EAE3D9] bg-[#FAF7F2]'}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                    </button>
                ))}
            </div>
            <Field label="Nominal (Rp)" error={errors.amount}>
                <input type="number" min="1" className={inputClass} value={data.amount} onChange={(e) => setData('amount', e.target.value)} required />
            </Field>
            <Field label="Keterangan" error={errors.description}>
                <input className={inputClass} value={data.description} onChange={(e) => setData('description', e.target.value)} required />
            </Field>
            <Field label="Kategori" hint="Misal: bahan_baku, operasional" error={errors.category}>
                <input className={inputClass} value={data.category} onChange={(e) => setData('category', e.target.value)} />
            </Field>
            <DatePicker label="Tanggal" value={data.entry_date} onChange={(v) => setData('entry_date', v)} error={errors.entry_date} />
        </Drawer>
    );
}

export default function Reports({ filters, summary, byPaymentMethod, byOrderType, pettyCash }) {
    const [startDate, setStartDate] = useState(filters.start_date);
    const [endDate, setEndDate] = useState(filters.end_date);
    const [adding, setAdding] = useState(false);

    const load = (start, end) => {
        setStartDate(start);
        setEndDate(end);
        router.get('/admin/reports', { start_date: start, end_date: end }, { preserveState: true, preserveScroll: true });
    };

    // Ongkir atau komponen lain di luar menu dan diskon.
    const other = summary.net_sales - (summary.gross_sales - summary.total_discount);
    const range = filters.start_date === filters.end_date
        ? formatDate(filters.start_date)
        : `${formatDate(filters.start_date)} – ${formatDate(filters.end_date)}`;

    return (
        <AdminLayout title="Laporan" subtitle={`${range} (WIB)`}>
            <div className="space-y-4 lg:space-y-5">
                <section className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
                    <div className="mb-4 flex flex-wrap gap-2">
                        {presets().map(([label, start, end]) => {
                            const on = start === filters.start_date && end === filters.end_date;
                            return (
                                <button key={label} type="button" aria-pressed={on} onClick={() => load(start, end)}
                                    className={`min-h-11 rounded-full px-4 text-sm font-medium ${on ? 'bg-[#2B1D16] text-white' : 'bg-[#EFE6D8] hover:bg-[#EAE3D9]'}`}>
                                    {label}
                                </button>
                            );
                        })}
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <div className="w-full sm:w-48"><DatePicker label="Dari" value={startDate} onChange={setStartDate} /></div>
                        <div className="w-full sm:w-48"><DatePicker label="Sampai" value={endDate} onChange={setEndDate} /></div>
                        <button type="button" onClick={() => load(startDate, endDate)} className={primaryButton}>Terapkan</button>
                        <a href={`/admin/reports/export?start_date=${filters.start_date}&end_date=${filters.end_date}`} className={`${ghostButton} sm:ml-auto`}>
                            <Download className="h-4 w-4" aria-hidden="true" /> Ekspor CSV
                        </a>
                    </div>
                </section>

                <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
                    <section className="rounded-3xl bg-[#1B3B2B] p-6 text-white">
                        <p className="text-sm text-white/75">Penjualan bersih</p>
                        <p className="mt-2 text-3xl font-bold tabular-nums">{rupiah(summary.net_sales)}</p>
                        <p className="mt-1 text-sm text-[#FFD98A]">{summary.paid_orders_count} order lunas</p>
                        <p className="mt-4 text-xs text-white/70">Setelah diskon, belum termasuk PB1.</p>
                    </section>
                    <Card title="Rincian penjualan" className="lg:col-span-2">
                        <dl className="text-sm">
                            <Line label="Penjualan kotor" value={rupiah(summary.gross_sales)} />
                            <Line label={`Diskon (voucher ${rupiah(summary.voucher_discount_total)})`} value={`− ${rupiah(summary.total_discount)}`} />
                            {other !== 0 && <Line label="Ongkir & lainnya" value={rupiah(other)} />}
                            <Line label="Penjualan bersih" value={rupiah(summary.net_sales)} strong />
                            <Line label="PB1 (titipan pajak)" value={rupiah(summary.tax_total)} />
                            <Line label="Total diterima" value={rupiah(summary.total_received)} strong />
                            {summary.ojol_orders_count > 0 && <Line label={`Komisi ojol (${summary.ojol_orders_count} order)`} value={rupiah(summary.ojol_commission_total)} />}
                        </dl>
                    </Card>
                </div>

                <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
                    <Card title="Metode bayar" hint="Uang diterima, termasuk PB1">
                        <Breakdown rows={byPaymentMethod} labels={METHOD} nameKey="method" />
                    </Card>
                    <Card title="Tipe order">
                        <Breakdown rows={byOrderType} labels={TYPE} nameKey="type" />
                    </Card>
                </div>

                <Card title="Kas kecil">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-2xl font-bold tabular-nums">{rupiah(pettyCash.current_balance)}</p>
                            <p className="text-xs text-[#2B1D16]/60">
                                Saldo saat ini · periode ini masuk {rupiah(pettyCash.in_total)}, keluar {rupiah(pettyCash.out_total)}
                            </p>
                        </div>
                        <button type="button" onClick={() => setAdding(true)} className={primaryButton}>
                            <Plus className="h-4 w-4" aria-hidden="true" /> Catat kas
                        </button>
                    </div>
                    {pettyCash.entries.length === 0 ? (
                        <p className="text-sm text-[#2B1D16]/60">Belum ada mutasi pada periode ini.</p>
                    ) : (
                        <ul className="divide-y divide-[#EAE3D9]">
                            {pettyCash.entries.map((entry) => (
                                <li key={entry.id} className="flex justify-between gap-3 py-3 text-sm">
                                    <div>
                                        <p className="font-semibold">{entry.description}</p>
                                        <p className="text-xs text-[#2B1D16]/60">{entry.category} · {entry.actor?.name ?? 'Admin'}</p>
                                    </div>
                                    <div className="text-right tabular-nums">
                                        <p className={`font-bold ${entry.type === 'in' ? 'text-[#1B3B2B]' : 'text-[#8F3F22]'}`}>
                                            {entry.type === 'in' ? '+' : '−'} {rupiah(entry.amount)}
                                        </p>
                                        <p className="text-xs text-[#2B1D16]/60">Saldo {rupiah(entry.balance_after)}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>
            </div>

            {adding && <CashDrawer defaultDate={filters.end_date} onClose={() => setAdding(false)} />}
        </AdminLayout>
    );
}
