import { Head } from '@inertiajs/react';
import { Printer } from 'lucide-react';

const rupiah = (amount) => new Intl.NumberFormat('id-ID').format(amount ?? 0);

const TYPE = { dine_in: 'Dine In', takeaway: 'Takeaway', delivery: 'Delivery' };
const METHOD = { cash: 'Tunai', qris_manual: 'QRIS', transfer_manual: 'Transfer' };

function Line({ label, value, bold = false }) {
    return (
        <div className={`flex justify-between gap-3 ${bold ? 'text-sm font-bold' : ''}`}>
            <span>{label}</span>
            <span className="tabular-nums">{value}</span>
        </div>
    );
}

const Rule = () => <div className="my-2 border-t border-dashed border-black/50" />;

export default function Receipt({ order, cashierName }) {
    const paid = order.payment_status === 'paid';
    const time = new Date(order.paid_at ?? order.created_at).toLocaleString('id-ID', {
        timeZone: 'Asia/Jakarta',
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    return (
        <>
            <Head title={`Struk ${order.order_number}`} />
            {/* Ukuran kertas thermal 80mm; tombol tidak ikut tercetak. */}
            <style>{'@page { size: 80mm auto; margin: 4mm; } @media print { body { background: #fff; } }'}</style>

            <div className="min-h-screen bg-[#FAF7F2] px-4 py-6 print:min-h-0 print:bg-white print:p-0">
                <div className="mx-auto w-full max-w-[300px] rounded-2xl border border-[#EAE3D9] bg-white p-5 font-mono text-xs text-black print:max-w-none print:rounded-none print:border-0 print:p-0">
                    <div className="text-center">
                        <img src="/images/assets/web_icon.png" alt="" className="mx-auto mb-1 h-12 w-12 object-contain" />
                        <p className="text-base font-bold">ROAST &amp; RISE</p>
                        <p>Coffee · Bakery · Daily Ritual</p>
                        <p>Jl. Kemang Timur No. 42, Jakarta Selatan</p>
                    </div>
                    <Rule />
                    <Line label="No." value={order.order_number} />
                    <Line label="Waktu" value={`${time} WIB`} />
                    <Line label="Kasir" value={cashierName ?? '-'} />
                    <Line label="Pelanggan" value={order.customer_name} />
                    <Line label="Tipe" value={TYPE[order.order_type] ?? order.order_type} />
                    {order.queue_number && <Line label="Antrean" value={`#${String(order.queue_number).padStart(3, '0')}`} />}
                    <Rule />
                    {order.items.map((item) => (
                        <div key={item.id} className="mb-1.5">
                            <p className="font-bold break-words">{item.product_name}</p>
                            {item.modifiers?.map((m) => (
                                <p key={m.id} className="pl-2">+ {m.modifier_name}</p>
                            ))}
                            {item.notes && <p className="pl-2 italic">{item.notes}</p>}
                            <Line label={`${item.quantity} × ${rupiah(item.line_total / item.quantity)}`} value={rupiah(item.line_total)} />
                        </div>
                    ))}
                    <Rule />
                    <Line label="Subtotal" value={rupiah(order.subtotal)} />
                    {order.voucher_discount > 0 && <Line label={`Voucher ${order.voucher_code ?? ''}`} value={`-${rupiah(order.voucher_discount)}`} />}
                    {order.points_discount > 0 && <Line label="Tukar poin" value={`-${rupiah(order.points_discount)}`} />}
                    {order.tax_amount > 0 && <Line label={`PB1 ${order.tax_percent}%`} value={rupiah(order.tax_amount)} />}
                    {order.delivery_fee > 0 && <Line label="Ongkir" value={rupiah(order.delivery_fee)} />}
                    <Rule />
                    <Line label="TOTAL (Rp)" value={rupiah(order.total_amount)} bold />
                    <Line label="Bayar" value={METHOD[order.payment_method] ?? order.payment_method} />
                    <p className="mt-2 text-center font-bold">
                        {order.order_status === 'cancelled' ? '** DIBATALKAN **' : paid ? '** LUNAS **' : '** BELUM LUNAS **'}
                    </p>
                    <Rule />
                    <p className="text-center">Terima kasih, sampai ngopi lagi!</p>
                </div>

                <button
                    type="button"
                    onClick={() => window.print()}
                    className="mx-auto mt-4 flex h-12 w-full max-w-[300px] items-center justify-center gap-2 rounded-full bg-[#1B3B2B] text-sm font-semibold text-white print:hidden"
                >
                    <Printer className="h-4 w-4" /> Cetak struk
                </button>
            </div>
        </>
    );
}
