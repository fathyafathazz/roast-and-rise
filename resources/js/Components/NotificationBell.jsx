import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';

const INTERVAL = 30000;

const signature = (o) => [o.order_status, o.payment_status, o.delivery_status].join('|');

function message(o) {
    if (o.order_status === 'cancelled') return 'Pesanan dibatalkan';
    if (o.order_status === 'completed') return 'Pesanan selesai';
    if (o.delivery_status === 'out_for_delivery') return 'Pesanan siap. Pesan kurirmu sekarang.';
    if (o.order_status === 'ready') return 'Pesanan siap diambil';
    if (o.order_status === 'processing') return 'Pesanan sedang diracik';
    if (o.payment_status === 'paid') return 'Pembayaran sudah diverifikasi';
    if (o.payment_status === 'pending_verification') return 'Pembayaran menunggu verifikasi';
    return 'Menunggu pembayaran';
}

const read = (key) => {
    try {
        return JSON.parse(window.localStorage.getItem(key));
    } catch {
        return null;
    }
};

const write = (key, value) => {
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // abaikan kalau penyimpanan browser tidak tersedia
    }
};

export function NotificationBell() {
    const { auth } = usePage().props;
    const user = auth?.user;
    const isCustomer = user && !['admin', 'kasir'].includes(user.role);
    const key = `roast_rise_seen_${user?.id}`;

    const [orders, setOrders] = useState([]);
    const [seen, setSeen] = useState(null);
    const [fresh, setFresh] = useState([]);
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!isCustomer) return undefined;
        let active = true;

        const load = async () => {
            if (document.hidden) return;
            try {
                const res = await fetch('/orders/updates', { headers: { Accept: 'application/json' } });
                if (!res.ok) return;
                const data = (await res.json()).orders;
                if (!active) return;
                let known = read(key);
                // Kunjungan pertama: status saat ini dianggap sudah dibaca
                if (!known) {
                    known = Object.fromEntries(data.map((o) => [o.id, signature(o)]));
                    write(key, known);
                }
                setSeen(known);
                setOrders(data);
            } catch {
                // jaringan putus, coba lagi di putaran berikutnya
            }
        };

        load();
        const timer = setInterval(load, INTERVAL);
        document.addEventListener('visibilitychange', load);
        return () => {
            active = false;
            clearInterval(timer);
            document.removeEventListener('visibilitychange', load);
        };
    }, [isCustomer, key]);

    useEffect(() => {
        if (!open) return undefined;
        const close = (e) => {
            if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener('pointerdown', close);
        document.addEventListener('keydown', close);
        return () => {
            document.removeEventListener('pointerdown', close);
            document.removeEventListener('keydown', close);
        };
    }, [open]);

    if (!isCustomer) return null;

    const unread = seen ? orders.filter((o) => seen[o.id] !== signature(o)).map((o) => o.id) : [];

    const toggle = () => {
        if (!open) {
            setFresh(unread);
            const next = { ...seen, ...Object.fromEntries(orders.map((o) => [o.id, signature(o)])) };
            setSeen(next);
            write(key, next);
        }
        setOpen((v) => !v);
    };

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-label={unread.length ? `Notifikasi, ${unread.length} belum dibaca` : 'Notifikasi'}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EAE3D9] bg-white text-[#2B1D16] hover:bg-[#EFE6D8]"
            >
                <Bell className="h-4 w-4" />
                {unread.length > 0 && <span className="absolute top-2 right-2.5 h-2.5 w-2.5 rounded-full bg-red-600 ring-2 ring-white" />}
            </button>
            {open && (
                <div className="fixed top-20 right-4 left-4 z-50 rounded-2xl border border-[#EAE3D9] bg-white p-2 text-left text-[#2B1D16] shadow-xl sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2 sm:w-80">
                    <p className="border-b border-[#EAE3D9] px-3 pt-1 pb-2 text-sm font-semibold">Notifikasi</p>
                    {orders.length === 0 ? (
                        <p className="px-3 py-5 text-center text-xs text-[#2B1D16]/70">Belum ada kabar pesanan.</p>
                    ) : (
                        orders.map((o) => (
                            <Link
                                key={o.id}
                                href={`/orders/${o.id}`}
                                className={`block rounded-xl px-3 py-2.5 hover:bg-[#EFE6D8] ${fresh.includes(o.id) ? 'bg-[#F8E1D0]' : ''}`}
                            >
                                <span className="block text-sm font-medium">{message(o)}</span>
                                <span className="block font-mono text-[11px] text-[#2B1D16]/65">{o.order_number}</span>
                            </Link>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
