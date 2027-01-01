import { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search } from 'lucide-react';
import AdminLayout from '../../Components/Admin/AdminLayout';
import { ConfirmDialog, Drawer, Field, ghostButton, iconButton, inputClass, primaryButton, rupiah } from '../../Components/Admin/ui';

const dateLabel = (value) =>
    new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });

const PAYMENT = { unpaid: 'Belum dibayar', pending_verification: 'Cek pembayaran', paid: 'Lunas', refunded: 'Dikembalikan', cancelled: 'Batal' };

const card = 'rounded-3xl border border-[#EAE3D9] bg-white p-4 sm:p-5';

function Status({ active }) {
    return (
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-[#E3EADB] text-[#1B3B2B]' : 'bg-[#F8E1D0] text-[#8F3F22]'}`}>
            {active ? 'Aktif' : 'Nonaktif'}
        </span>
    );
}

function CashierDrawer({ cashier, onClose }) {
    const form = useForm({ name: cashier.name ?? '', email: cashier.email ?? '', password: '' });
    const { data, setData, errors } = form;
    const options = { preserveScroll: true, onSuccess: onClose };

    return (
        <Drawer
            title={cashier.id ? 'Ubah akun kasir' : 'Akun kasir baru'}
            onClose={onClose}
            processing={form.processing}
            onSubmit={() => (cashier.id ? form.put(`/admin/team/cashiers/${cashier.id}`, options) : form.post('/admin/team/cashiers', options))}
        >
            {errors.team && <p role="alert" className="rounded-xl bg-[#F8E1D0] px-3 py-2 text-sm text-[#8F3F22]">{errors.team}</p>}
            <Field label="Nama (muncul di struk)" error={errors.name}>
                <input className={inputClass} value={data.name} onChange={(e) => setData('name', e.target.value)} maxLength={80} required />
            </Field>
            <Field label="Email untuk masuk" error={errors.email}>
                <input type="email" className={inputClass} value={data.email} onChange={(e) => setData('email', e.target.value)} autoComplete="off" required />
            </Field>
            <Field
                label={cashier.id ? 'Kata sandi baru' : 'Kata sandi'}
                hint={cashier.id ? 'Kosongkan kalau tidak diganti. Kalau diganti, kasir perlu masuk ulang.' : 'Minimal 8 karakter. Berikan langsung ke kasirnya.'}
                error={errors.password}
            >
                <input type="password" className={inputClass} value={data.password} onChange={(e) => setData('password', e.target.value)} autoComplete="new-password" minLength={8} required={!cashier.id} />
            </Field>
        </Drawer>
    );
}

export default function Team({ cashiers, customers, customer, search, demoMode }) {
    const { errors } = usePage().props;
    const [tab, setTab] = useState(() => (customer || search || customers.current_page > 1 ? 'customers' : 'cashiers'));
    const [editing, setEditing] = useState(null);
    const [toggling, setToggling] = useState(null);
    const [term, setTerm] = useState(search);

    const visit = (params) => router.get('/admin/team', params, { preserveState: true, preserveScroll: true });
    const listParams = { search: search || undefined, page: customers.current_page > 1 ? customers.current_page : undefined };

    const confirmToggle = () => {
        router.patch(`/admin/team/${toggling.id}/active`, { is_active: !toggling.is_active }, { preserveScroll: true });
        setToggling(null);
    };

    const toggleButton = (user) => (
        <button type="button" onClick={() => setToggling(user)} disabled={demoMode} className={`${ghostButton} disabled:opacity-40`}>
            {user.is_active ? 'Nonaktifkan' : 'Aktifkan'}
        </button>
    );

    return (
        <AdminLayout title="Tim & Pelanggan" subtitle="Akun kasir dan daftar pelanggan terdaftar.">
            {demoMode && <p className="mb-4 rounded-2xl bg-[#F1E4CF] px-4 py-3 text-sm">Mode demo: akun hanya bisa dilihat, dan email pelanggan disamarkan.</p>}
            {errors?.team && <p role="alert" className="mb-4 rounded-2xl bg-[#F8E1D0] px-4 py-3 text-sm text-[#8F3F22]">{errors.team}</p>}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1 rounded-full bg-[#EFE6D8] p-1">
                    {[['cashiers', `Kasir (${cashiers.length})`], ['customers', `Pelanggan (${customers.total})`]].map(([value, label]) => (
                        <button key={value} type="button" aria-pressed={tab === value} onClick={() => setTab(value)}
                            className={`min-h-11 rounded-full px-5 text-sm font-semibold ${tab === value ? 'bg-[#1B3B2B] text-white' : 'text-[#2B1D16]/70'}`}>
                            {label}
                        </button>
                    ))}
                </div>
                {tab === 'cashiers' ? (
                    <button type="button" className={primaryButton} onClick={() => setEditing({})} disabled={demoMode}>
                        <Plus className="h-4 w-4" aria-hidden="true" /> Tambah kasir
                    </button>
                ) : (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            visit({ search: term || undefined });
                        }}
                        className="relative w-full sm:w-72"
                    >
                        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B1D16]/45" aria-hidden="true" />
                        <input type="search" aria-label="Cari pelanggan" placeholder="Cari nama atau email, lalu Enter" value={term} onChange={(e) => setTerm(e.target.value)}
                            className="min-h-11 w-full rounded-full border border-[#EAE3D9] bg-white pl-10 pr-4 text-sm" />
                    </form>
                )}
            </div>

            {tab === 'cashiers' && (
                <ul className={`${card} divide-y divide-[#EAE3D9]`}>
                    {cashiers.map((user) => (
                        <li key={user.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold">{user.name}</p>
                                <p className="truncate text-sm text-[#2B1D16]/60">{user.email} · {user.orders_count} transaksi</p>
                            </div>
                            <Status active={user.is_active} />
                            <button type="button" className={iconButton} onClick={() => setEditing(user)} disabled={demoMode} aria-label={`Ubah ${user.name}`}>
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            {toggleButton(user)}
                        </li>
                    ))}
                    {cashiers.length === 0 && <li className="py-6 text-center text-sm text-[#2B1D16]/60">Belum ada akun kasir.</li>}
                </ul>
            )}

            {tab === 'customers' && (
                <div className={card}>
                    <ul className="divide-y divide-[#EAE3D9]">
                        {customers.data.map((user) => (
                            <li key={user.id}>
                                <button type="button" onClick={() => visit({ ...listParams, customer: user.id })} className="flex min-h-16 w-full flex-wrap items-center gap-3 py-3 text-left">
                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold">{user.name}</p>
                                        <p className="truncate text-sm text-[#2B1D16]/60">{user.email}</p>
                                    </div>
                                    <p className="text-sm tabular-nums text-[#2B1D16]/70">{user.orders_count} pesanan · {user.points_balance} poin</p>
                                    <Status active={user.is_active} />
                                </button>
                            </li>
                        ))}
                        {customers.data.length === 0 && <li className="py-6 text-center text-sm text-[#2B1D16]/60">Pelanggan tidak ditemukan.</li>}
                    </ul>
                    {customers.last_page > 1 && (
                        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                            <button type="button" className={`${ghostButton} disabled:opacity-40`} disabled={customers.current_page === 1}
                                onClick={() => visit({ ...listParams, page: customers.current_page - 1 })}>Sebelumnya</button>
                            <span className="tabular-nums">{customers.current_page} / {customers.last_page}</span>
                            <button type="button" className={`${ghostButton} disabled:opacity-40`} disabled={customers.current_page === customers.last_page}
                                onClick={() => visit({ ...listParams, page: customers.current_page + 1 })}>Berikutnya</button>
                        </div>
                    )}
                </div>
            )}

            {customer && tab === 'customers' && (
                <section className={`${card} mt-4`} aria-label={`Detail ${customer.name}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="font-serif text-xl font-semibold">{customer.name}</h2>
                            <p className="text-sm text-[#2B1D16]/60">{customer.email} · daftar {dateLabel(customer.created_at)}</p>
                        </div>
                        <div className="flex gap-2">
                            {toggleButton(customer)}
                            <button type="button" className={ghostButton} onClick={() => visit(listParams)}>Tutup</button>
                        </div>
                    </div>
                    <p className="mt-3 rounded-2xl bg-[#FAF7F2] px-4 py-3 text-sm tabular-nums">
                        Total belanja <strong>{rupiah(customer.total_spent)}</strong> · Poin <strong>{customer.points_balance}</strong>
                    </p>
                    <ul className="mt-2 divide-y divide-[#EAE3D9] text-sm">
                        {customer.orders.map((order) => (
                            <li key={order.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                                <span className="font-mono">{order.order_number}</span>
                                <span className="text-[#2B1D16]/60">{dateLabel(order.created_at)}</span>
                                <span>{order.order_status === 'cancelled' ? 'Batal' : (PAYMENT[order.payment_status] ?? order.payment_status)}</span>
                                <span className="font-semibold tabular-nums">{rupiah(order.total_amount)}</span>
                            </li>
                        ))}
                        {customer.orders.length === 0 && <li className="py-4 text-[#2B1D16]/60">Belum pernah pesan.</li>}
                    </ul>
                </section>
            )}

            {editing && <CashierDrawer cashier={editing} onClose={() => setEditing(null)} />}
            {toggling && (
                <ConfirmDialog
                    title={toggling.is_active ? 'Nonaktifkan akun?' : 'Aktifkan akun?'}
                    message={toggling.is_active ? `${toggling.name} langsung keluar dan tidak bisa masuk sampai diaktifkan lagi. Riwayat transaksi tetap ada.` : `${toggling.name} bisa masuk lagi.`}
                    confirmLabel={toggling.is_active ? 'Ya, nonaktifkan' : 'Ya, aktifkan'}
                    onCancel={() => setToggling(null)}
                    onConfirm={confirmToggle}
                />
            )}
        </AdminLayout>
    );
}
