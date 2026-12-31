import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

const rupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);

/** Rincian dari server sebelum pesanan dibuat (voucher, poin, PB1). */
export function useQuote(subtotal, voucherCode = '', points = 0) {
    const percent = usePage().props.taxPercent ?? 0;
    const code = voucherCode.trim();
    const key = `${subtotal}|${code}|${points}`;
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (subtotal <= 0 || (!code && !points)) {
            return undefined;
        }
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const params = new URLSearchParams({ subtotal, voucher_code: code, points });
                const res = await fetch(`/orders/quote?${params}`, { headers: { Accept: 'application/json' }, signal: controller.signal });
                if (!res.ok) {
                    throw new Error('quote');
                }
                setResult({ key, data: await res.json() });
            } catch (e) {
                if (e.name !== 'AbortError') {
                    setResult({ key, failed: true });
                }
            }
        }, 400);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [key]);

    const tax = Math.round((subtotal * percent) / 100);
    const local = { subtotal, voucher_discount: 0, points_discount: 0, tax_percent: percent, tax_amount: tax, total_amount: subtotal + tax };
    const needsServer = subtotal > 0 && (code !== '' || points > 0);
    const current = result?.key === key ? result : null;

    return {
        quote: needsServer && current?.data ? current.data : local,
        pending: needsServer && !current,
        failed: needsServer && Boolean(current?.failed),
    };
}

function Row({ label, value, className = '' }) {
    return (
        <div className={`flex justify-between gap-3 ${className}`}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
        </div>
    );
}

export function PriceBreakdown({ data, totalLabel = 'Total Bayar' }) {
    return (
        <dl className="space-y-1.5 text-sm text-[#2B1D16]">
            <Row label="Subtotal" value={rupiah(data.subtotal)} />
            {data.voucher_discount > 0 && (
                <Row
                    label={`Voucher ${data.voucher_code ?? ''}`}
                    value={`− ${rupiah(data.voucher_discount)}`}
                    className="font-medium text-[#1B3B2B]"
                />
            )}
            {data.points_discount > 0 && (
                <Row label="Tukar poin" value={`− ${rupiah(data.points_discount)}`} className="font-medium text-[#1B3B2B]" />
            )}
            {data.tax_amount > 0 && <Row label={`PB1 (${data.tax_percent}%)`} value={rupiah(data.tax_amount)} />}
            {data.delivery_fee > 0 && <Row label="Ongkir" value={rupiah(data.delivery_fee)} />}
            <Row label={totalLabel} value={rupiah(data.total_amount)} className="border-t border-[#EAE3D9] pt-2 text-base font-bold" />
        </dl>
    );
}
