import { Link, usePage } from '@inertiajs/react';
import { ChevronRight, CircleCheck, MessageSquare, PackageOpen, Wallet } from 'lucide-react';
import AdminLayout from '../../Components/Admin/AdminLayout';

const rupiah = (amount) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0, minimumFractionDigits: 0 }).format(amount);

const dayName = (date, weekday = 'short') =>
    new Date(`${date}T00:00:00+07:00`).toLocaleDateString('id-ID', { weekday, timeZone: 'Asia/Jakarta' });

const METHOD = { cash: 'Tunai', qris_manual: 'QRIS', transfer_manual: 'Transfer', doku: 'DOKU' };

function orderStatus(order) {
    if (order.order_status === 'cancelled') return ['Dibatalkan', 'bg-[#F8E1D0] text-[#8F3F22]'];
    if (order.payment_status === 'pending_verification') return ['Cek pembayaran', 'bg-[#FFD98A] text-[#2B1D16]'];
    if (order.payment_status === 'unpaid') return ['Belum bayar', 'bg-[#EFE6D8] text-[#2B1D16]'];
    const labels = { pending: 'Menunggu', processing: 'Diracik', ready: 'Siap', completed: 'Selesai' };
    return [labels[order.order_status] ?? order.order_status, 'bg-[#E3EADB] text-[#1B3B2B]'];
}

const Card = ({ title, hint, className = '', children }) => (
    <section className={`rounded-3xl border border-[#EAE3D9] bg-white p-5 sm:p-6 ${className}`}>
        <div className="mb-4 flex items-baseline justify-between gap-3">
            <h2 className="font-serif text-lg font-semibold">{title}</h2>
            {hint && <p className="text-xs text-[#2B1D16]/60">{hint}</p>}
        </div>
        {children}
    </section>
);

function Stat({ label, value, note }) {
    return (
        <div className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
            <p className="text-sm text-[#2B1D16]/65">{label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
            <p className="mt-1 text-xs text-[#2B1D16]/60">{note}</p>
        </div>
    );
}

export default function Dashboard({ today, yesterday, daily, topProducts, paymentMethods, pendingPayments, pendingReviews, lowStock, recentOrders }) {
    const { auth } = usePage().props;
    const hour = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }));
    const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 18 ? 'Selamat sore' : 'Selamat malam';
    const max = Math.max(...daily.map((d) => d.sales), 1);
    const weekSales = daily.reduce((sum, d) => sum + d.sales, 0);
    const change = yesterday.sales > 0 ? Math.round(((today.sales - yesterday.sales) / yesterday.sales) * 100) : null;
    const methodTotal = paymentMethods.reduce((sum, m) => sum + m.total, 0);

    const actions = [
        pendingPayments > 0 && { icon: Wallet, label: `${pendingPayments} pembayaran menunggu dicek`, href: '/pos' },
        lowStock.length > 0 && {
            icon: PackageOpen,
            label: `Stok menipis: ${lowStock.map((p) => `${p.name} (${p.stock})`).join(', ')}`,
            href: '/admin/catalog',
        },
        pendingReviews > 0 && { icon: MessageSquare, label: `${pendingReviews} ulasan belum disetujui`, href: '/admin/catalog?tab=reviews' },
    ].filter(Boolean);

    const dateLabel = new Date().toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
    });

    return (
        <AdminLayout title={`${greeting}, ${auth?.user?.name ?? 'Admin'}`} tabTitle="Dashboard" subtitle={dateLabel}>
            <div className="space-y-4 lg:space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-3xl bg-[#1B3B2B] p-5 text-white">
                        <p className="text-sm text-white/75">Penjualan hari ini</p>
                        <p className="mt-2 text-2xl font-bold tabular-nums">{rupiah(today.sales)}</p>
                        <p className="mt-1 text-xs text-[#FFD98A]">
                            {change === null ? 'Kemarin belum ada penjualan' : `${change >= 0 ? 'Naik' : 'Turun'} ${Math.abs(change)}% dari kemarin`}
                        </p>
                    </div>
                    <Stat label="Order lunas" value={today.orders} note={`Kemarin ${yesterday.orders} order`} />
                    <Stat label="Rata-rata per order" value={rupiah(today.orders ? Math.round(today.sales / today.orders) : 0)} note="Hari ini" />
                    <Stat label="PB1 hari ini" value={rupiah(today.tax)} note="Titipan pajak, di luar penjualan" />
                </div>

                <Card title="Perlu tindakan">
                    {actions.length === 0 ? (
                        <p className="flex items-center gap-2 text-sm text-[#1B3B2B]">
                            <CircleCheck className="h-4 w-4" aria-hidden="true" /> Semua beres.
                        </p>
                    ) : (
                        <ul className="grid gap-2">
                            {actions.map(({ icon: Icon, label, href }) => (
                                <li key={href}>
                                    <Link href={href} className="flex min-h-12 items-center gap-3 rounded-2xl bg-[#FAF7F2] px-4 py-2 text-sm font-medium hover:bg-[#EFE6D8]">
                                        <Icon className="h-4 w-4 shrink-0 text-[#8F3F22]" aria-hidden="true" />
                                        <span className="flex-1">{label}</span>
                                        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Card>

                <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
                    <Card title="Penjualan 7 hari" hint={`Total ${rupiah(weekSales)}`} className="lg:col-span-2">
                        <ul className="flex h-52 items-end gap-2 sm:gap-4">
                            {daily.map((d, i) => (
                                <li key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${dayName(d.date, 'long')}: ${rupiah(d.sales)}`}>
                                    <span className="sr-only">{`${dayName(d.date, 'long')}: ${rupiah(d.sales)}`}</span>
                                    <span aria-hidden="true" className="text-[11px] font-semibold tabular-nums text-[#2B1D16]/70">
                                        {d.sales > 0 ? `${Math.round(d.sales / 1000).toLocaleString('id-ID')}rb` : '0'}
                                    </span>
                                    <div aria-hidden="true" className="flex w-full flex-1 items-end">
                                        <div
                                            className={`w-full rounded-xl ${i === daily.length - 1 ? 'bg-[#C47344]' : 'bg-[#E3EADB]'}`}
                                            style={{ height: `${Math.max((d.sales / max) * 100, 3)}%` }}
                                        />
                                    </div>
                                    <span aria-hidden="true" className={`text-xs ${i === daily.length - 1 ? 'font-bold' : 'text-[#2B1D16]/60'}`}>{dayName(d.date)}</span>
                                </li>
                            ))}
                        </ul>
                    </Card>

                    <Card title="Menu terlaris" hint="7 hari">
                        {topProducts.length === 0 ? (
                            <p className="text-sm text-[#2B1D16]/60">Belum ada penjualan.</p>
                        ) : (
                            <ol className="space-y-3">
                                {topProducts.map((p, i) => (
                                    <li key={p.product_name} className="flex items-center gap-3 text-sm">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1E4CF] text-xs font-bold">{i + 1}</span>
                                        <span className="flex-1 font-medium">{p.product_name}</span>
                                        <span className="shrink-0 tabular-nums text-[#2B1D16]/65">{p.quantity} terjual</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </Card>

                    <Card title="Order terbaru" className="lg:col-span-2">
                        {recentOrders.length === 0 ? (
                            <p className="text-sm text-[#2B1D16]/60">Belum ada order.</p>
                        ) : (
                            <ul className="divide-y divide-[#EAE3D9]">
                                {recentOrders.map((order) => {
                                    const [label, tone] = orderStatus(order);
                                    return (
                                        <li key={order.id}>
                                            <Link href={`/orders/${order.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm hover:bg-[#FAF7F2]">
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate font-semibold">{order.customer_name}</span>
                                                    <span className="block text-xs text-[#2B1D16]/60">
                                                        {order.order_number} ·{' '}
                                                        {new Date(order.created_at).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' })}
                                                    </span>
                                                </span>
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{label}</span>
                                                <span className="w-28 text-right font-semibold tabular-nums">{rupiah(order.total_amount)}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </Card>

                    <Card title="Metode bayar" hint="7 hari">
                        {paymentMethods.length === 0 ? (
                            <p className="text-sm text-[#2B1D16]/60">Belum ada transaksi.</p>
                        ) : (
                            <ul className="space-y-4">
                                {paymentMethods.map((m) => (
                                    <li key={m.method} className="text-sm">
                                        <div className="flex justify-between gap-3">
                                            <span className="font-medium">{METHOD[m.method] ?? m.method} · {m.count}x</span>
                                            <span className="tabular-nums">{rupiah(m.total)}</span>
                                        </div>
                                        <div className="mt-1.5 h-2 rounded-full bg-[#EFE6D8]">
                                            <div className="h-2 rounded-full bg-[#1B3B2B]" style={{ width: `${methodTotal ? (m.total / methodTotal) * 100 : 0}%` }} />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </div>
            </div>
        </AdminLayout>
    );
}
