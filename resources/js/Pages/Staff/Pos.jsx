import { useEffect, useMemo, useRef, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    Check,
    CheckCircle2,
    Coffee,
    LayoutDashboard,
    LogOut,
    Minus,
    Plus,
    Printer,
    Search,
    ShoppingBag,
    Trash2,
    X,
} from "lucide-react";
import { PriceBreakdown, useQuote } from "../../Components/PriceBreakdown";
import { CustomizeSheet } from "../../Components/Customer/CustomizeSheet";
import { ConfirmDialog } from "../../Components/Admin/ui";
import { BrandLogo } from "../../Components/BrandLogo";
import { LogoutDialog } from "../../Components/LogoutDialog";

const rupiah = (amount) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);

const queueLabel = (num) =>
    num ? `#${String(num).padStart(3, "0")}` : "Belum ada no.";

const ORDER_TYPES = [
    { value: "dine_in", label: "Dine In" },
    { value: "takeaway", label: "Takeaway" },
    { value: "delivery", label: "Dijemput Kurir" },
];

const PAYMENTS = [
    { value: "cash", label: "Tunai" },
    { value: "qris_manual", label: "QRIS" },
    { value: "transfer_manual", label: "Transfer" },
];

const PAYMENT_LABEL = {
    unpaid: "Belum dibayar",
    pending_verification: "Cek pembayaran",
    paid: "Lunas",
    refunded: "Dikembalikan",
    cancelled: "Batal",
};

const isUnpaid = (o) =>
    ["unpaid", "pending_verification"].includes(o.payment_status);
const isClosed = (o) => ["completed", "cancelled"].includes(o.order_status);

const COLUMNS = [
    {
        key: "pay",
        title: "Menunggu bayar",
        dot: "bg-[#C47344]",
        match: (o) => !isClosed(o) && isUnpaid(o),
    },
    {
        key: "make",
        title: "Diracik",
        dot: "bg-[#D9A441]",
        match: (o) =>
            !isUnpaid(o) && ["pending", "processing"].includes(o.order_status),
    },
    {
        key: "ready",
        title: "Siap dipanggil",
        dot: "bg-[#1B3B2B]",
        match: (o) => !isUnpaid(o) && o.order_status === "ready",
    },
];

const focusRing =
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47344]";
const inputClass = `mt-1 h-11 w-full rounded-xl border border-[#EAE3D9] bg-white px-3 text-sm ${focusRing}`;

function Segmented({ label, options, value, onChange }) {
    return (
        <div
            role="group"
            aria-label={label}
            className="grid grid-cols-3 gap-1 rounded-xl bg-[#EFE6D8] p-1"
        >
            {options.map((opt) => (
                <button
                    key={opt.value}
                    type="button"
                    aria-pressed={value === opt.value}
                    onClick={() => onChange(opt.value)}
                    className={`h-10 rounded-lg text-xs font-semibold ${focusRing} ${
                        value === opt.value
                            ? "bg-white text-[#1B3B2B] shadow-sm"
                            : "text-[#2B1D16]/65"
                    }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}

const SEEN_KEY = "roast_pos_seen";

const loadSeen = (orders) => {
    try {
        const saved = JSON.parse(localStorage.getItem(SEEN_KEY));
        if (Array.isArray(saved)) {
            return saved;
        }
    } catch {
        // Penyimpanan browser tidak tersedia; anggap antrean saat ini sudah dilihat.
    }
    return orders.map((o) => o.id);
};

function QueueCard({ order, isNew, onSeen }) {
    const delivery = order.order_type === "delivery";
    const typeLabel =
        ORDER_TYPES.find((t) => t.value === order.order_type)?.label ??
        order.order_type;

    const setStatus = (status, deliveryStatus) => {
        if (delivery) {
            router.patch(
                `/staff/orders/${order.id}/delivery-status`,
                { delivery_status: deliveryStatus },
                { preserveScroll: true },
            );
        } else {
            router.patch(
                `/staff/orders/${order.id}/status`,
                { order_status: status },
                { preserveScroll: true },
            );
        }
    };

    const [confirmCancel, setConfirmCancel] = useState(false);
    const [confirmPickup, setConfirmPickup] = useState(false);

    const cancel = () => {
        setConfirmCancel(false);
        router.patch(
            `/staff/orders/${order.id}/status`,
            { order_status: "cancelled" },
            { preserveScroll: true },
        );
    };

    let action;
    if (isUnpaid(order)) {
        action = {
            label: "Verifikasi lunas",
            tone: "bg-[#A85D32]",
            run: () =>
                router.patch(
                    `/staff/orders/${order.id}/verify-payment`,
                    {},
                    { preserveScroll: true },
                ),
        };
    } else if (order.order_status === "ready") {
        action = {
            label: delivery ? "Sudah dibawa kurir" : "Sudah diambil",
            tone: "bg-[#2B1D16]",
            run: () => setStatus("completed", "completed"),
        };
    } else {
        action = {
            label: delivery ? "Siap dijemput" : "Tandai siap",
            tone: "bg-[#1B3B2B]",
            run: () => setStatus("ready", "out_for_delivery"),
        };
    }

    return (
        <article
            onClick={() => isNew && onSeen(order.id)}
            className={`rounded-2xl border bg-white p-4 ${isNew ? "border-[#B3261E] ring-2 ring-[#B3261E]/25" : "border-[#EAE3D9]"}`}
        >
            {isNew && (
                <span className="mb-2 inline-block rounded-full bg-[#B3261E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Baru
                </span>
            )}
            <p
                className="line-clamp-2 font-serif text-lg leading-snug font-bold break-words"
                title={order.customer_name}
            >
                {order.customer_name}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#2B1D16]/65 tabular-nums">
                    {queueLabel(order.queue_number)} · {typeLabel}
                </p>
                <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        order.payment_status === "paid"
                            ? "bg-[#E3EADB] text-[#1B3B2B]"
                            : "bg-[#F8E1D0] text-[#8F3F22]"
                    }`}
                >
                    {PAYMENT_LABEL[order.payment_status] ??
                        order.payment_status}
                </span>
            </div>

            <ul className="mt-3 space-y-2 border-t border-dashed border-[#EAE3D9] pt-3 text-sm">
                {order.items?.map((item) => (
                    <li key={item.id} className="flex gap-2">
                        <span className="w-6 shrink-0 font-bold tabular-nums">
                            {item.quantity}×
                        </span>
                        <span>
                            {item.product_name}
                            {item.modifiers?.length > 0 && (
                                <span className="block text-xs text-[#8F3F22]">
                                    {item.modifiers
                                        .map((m) => m.modifier_name)
                                        .join(", ")}
                                </span>
                            )}
                            {item.notes && (
                                <span className="block text-xs italic text-[#2B1D16]/65">
                                    {item.notes}
                                </span>
                            )}
                        </span>
                    </li>
                ))}
            </ul>

            {order.notes && (
                <p className="mt-3 rounded-lg bg-[#F1E4CF] px-3 py-2 text-xs font-medium">
                    {order.notes}
                </p>
            )}

            <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-mono text-[#2B1D16]/55">
                    {order.order_number}
                </span>
                <span className="font-bold tabular-nums">
                    {rupiah(order.total_amount)}
                </span>
            </div>

            <div className="mt-3 flex gap-2">
                <button
                    type="button"
                    onClick={delivery && order.order_status === "ready" && !isUnpaid(order) ? () => setConfirmPickup(true) : action.run}
                    className={`h-11 flex-1 rounded-full text-sm font-semibold text-white ${action.tone} ${focusRing}`}
                >
                    {action.label}
                </button>
                <a
                    href={`/pos/orders/${order.id}/receipt`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Struk ${order.customer_name}`}
                    title="Struk"
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EAE3D9] ${focusRing}`}
                >
                    <Printer className="h-4 w-4" />
                </a>
                <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    aria-label={`Batalkan pesanan ${order.customer_name}`}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#EAE3D9] text-[#8F3F22] ${focusRing}`}
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
            {confirmPickup && (
                <ConfirmDialog
                    title="Sudah dibawa kurir?"
                    message="Cocokkan dengan data di aplikasi kurir."
                    confirmLabel="Ya, sudah dibawa"
                    confirmClass="bg-[#1B3B2B]"
                    onCancel={() => setConfirmPickup(false)}
                    onConfirm={() => {
                        setConfirmPickup(false);
                        action.run();
                    }}
                >
                    <div className="mt-3 rounded-2xl bg-[#FAF7F2] p-3 text-sm">
                        <p className="font-semibold break-words">{order.customer_name}</p>
                        <p className="tabular-nums">Antrean {queueLabel(order.queue_number)}</p>
                        <p className="font-mono text-xs">{order.order_number}</p>
                        <ul className="mt-2 max-h-40 overflow-y-auto border-t border-[#EAE3D9] pt-2">
                            {order.items?.map((item) => (
                                <li key={item.id}>
                                    {item.quantity}× {item.product_name}
                                    {item.modifiers?.length > 0 && ` (${item.modifiers.map((m) => m.modifier_name).join(", ")})`}
                                </li>
                            ))}
                        </ul>
                    </div>
                </ConfirmDialog>
            )}
            {confirmCancel && (
                <ConfirmDialog
                    title="Batalkan pesanan?"
                    message={`Pesanan ${order.customer_name} (${queueLabel(order.queue_number)}) dibatalkan dan stok dikembalikan.`}
                    confirmLabel="Ya, batalkan"
                    onCancel={() => setConfirmCancel(false)}
                    onConfirm={cancel}
                />
            )}
        </article>
    );
}

export default function Pos({ todayWib, categories, products, queueOrders }) {
    const { auth, flash, errors } = usePage().props;
    const [tab, setTab] = useState("pos");
    const logoutRef = useRef(null);
    const [category, setCategory] = useState("all");
    const [search, setSearch] = useState("");
    const [customizing, setCustomizing] = useState(null);
    const [cart, setCart] = useState([]);
    const [cartOpen, setCartOpen] = useState(false);
    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");
    const [tableNumber, setTableNumber] = useState("");
    const [orderType, setOrderType] = useState("dine_in");
    const [paymentMethod, setPaymentMethod] = useState("cash");
    const [cash, setCash] = useState("");
    const [voucherCode, setVoucherCode] = useState("");
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(flash?.success ?? "");

    useEffect(() => setSuccess(flash?.success ?? ""), [flash]);

    // Pesanan online masuk sendiri ke papan antrean tanpa refresh manual.
    useEffect(() => {
        const timer = setInterval(() => {
            if (document.visibilityState === "visible") {
                router.reload({ only: ["queueOrders", "products"] });
            }
        }, 15000);
        return () => clearInterval(timer);
    }, []);

    const visibleProducts = useMemo(() => {
        const term = search.trim().toLowerCase();
        return products.filter(
            (p) =>
                (category === "all" || p.category?.slug === category) &&
                (!term || p.name.toLowerCase().includes(term)),
        );
    }, [products, category, search]);

    const columns = COLUMNS.map((col) => ({
        ...col,
        orders: queueOrders.filter(col.match),
    }));
    const activeCount = columns.reduce(
        (sum, col) => sum + col.orders.length,
        0,
    );
    const done = queueOrders.filter(isClosed);

    // "Baru" = pesanan online yang belum dilihat kasir (pesanan dari kasir sendiri tidak dihitung).
    const [seen, setSeen] = useState(() => loadSeen(queueOrders));
    const newIds = columns
        .flatMap((col) => col.orders)
        .filter((o) => o.channel !== "pos" && !seen.includes(o.id))
        .map((o) => o.id);
    const markSeen = (...ids) =>
        setSeen((prev) => [...new Set([...prev, ...ids])].slice(-300));

    useEffect(() => {
        try {
            localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
        } catch {
            // Abaikan: penanda hanya berlaku sampai halaman ditutup.
        }
    }, [seen]);

    const changeTab = (next) => {
        if (tab === "queue" && next !== "queue") {
            markSeen(...newIds);
        }
        setTab(next);
    };

    const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);
    const total = cart.reduce((sum, i) => sum + i.unit_total * i.quantity, 0);
    const qtyInCart = (productId) =>
        cart
            .filter((i) => i.product.id === productId)
            .reduce((sum, i) => sum + i.quantity, 0);

    const { quote, pending, failed } = useQuote(total, voucherCode);
    const payable = quote.total_amount;
    const blocked = pending || failed || Boolean(quote.voucher_error);
    const received = Number(cash || 0);
    const short = paymentMethod === "cash" && cash !== "" && received < payable;

    const addToCart = (entry) => {
        const modifierIds = [...entry.modifier_ids].sort((a, b) => a - b);
        const key = `${entry.product.id}:${modifierIds.join(",")}:${entry.notes}`;
        setSuccess("");
        setCart((prev) =>
            prev.some((i) => i.key === key)
                ? prev.map((i) =>
                      i.key === key
                          ? { ...i, quantity: i.quantity + entry.quantity }
                          : i,
                  )
                : [...prev, { ...entry, key }],
        );
    };

    const pickProduct = (product) => {
        if (product.modifier_groups?.length) {
            setCustomizing(product);
            return;
        }
        addToCart({
            product,
            quantity: 1,
            notes: "",
            modifier_ids: [],
            modifiers: [],
            unit_total: product.price,
        });
    };

    const changeQty = (key, delta) =>
        setCart((prev) =>
            prev
                .map((i) =>
                    i.key === key ? { ...i, quantity: i.quantity + delta } : i,
                )
                .filter((i) => i.quantity > 0),
        );

    const submit = (e) => {
        e.preventDefault();
        if (cart.length === 0 || submitting || short || blocked) {
            return;
        }

        const table =
            orderType === "dine_in" && tableNumber.trim()
                ? `Meja ${tableNumber.trim()}`
                : "";

        setSubmitting(true);
        router.post(
            "/pos/orders",
            {
                customer_name: customerName.trim() || "Tamu Kedai",
                customer_phone: customerPhone,
                order_type: orderType,
                payment_method: paymentMethod,
                voucher_code: voucherCode.trim() || null,
                notes: [table, notes.trim()].filter(Boolean).join(" · "),
                items: cart.map((i) => ({
                    product_id: i.product.id,
                    quantity: i.quantity,
                    notes: i.notes,
                    modifier_ids: i.modifier_ids,
                })),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCart([]);
                    setCartOpen(false);
                    setCustomerName("");
                    setCustomerPhone("");
                    setTableNumber("");
                    setCash("");
                    setVoucherCode("");
                    setNotes("");
                },
                onFinish: () => setSubmitting(false),
            },
        );
    };

    return (
        <>
            <Head title="POS Kasir & Antrean WIB" />

            <div className="flex h-dvh flex-col overflow-hidden bg-[#FAF7F2] text-[#2B1D16]">
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3D9] bg-white px-4 py-3 lg:px-6">
                    <div className="flex items-center gap-3">
                        <BrandLogo href="/pos" />
                        <div>
                            <p className="font-serif text-lg font-bold">
                                ROAST{" "}
                                <span className="text-[#C47344]">&amp;</span>{" "}
                                RISE · POS
                            </p>
                            <p className="text-xs text-[#2B1D16]/65 tabular-nums">
                                {todayWib} ·{" "}
                                {auth?.user?.role === "admin"
                                    ? "Admin"
                                    : "Kasir"}
                                : {auth?.user?.name}
                            </p>
                        </div>
                    </div>

                    <nav className="order-last flex w-full gap-1 rounded-full bg-[#EFE6D8] p-1 md:order-none md:w-auto">
                        {[
                            { value: "pos", label: "Kasir" },
                            {
                                value: "queue",
                                label: "Antrean",
                                badge: activeCount,
                            },
                        ].map((t) => (
                            <button
                                key={t.value}
                                type="button"
                                aria-pressed={tab === t.value}
                                onClick={() => changeTab(t.value)}
                                className={`inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-6 whitespace-nowrap text-sm font-semibold ${focusRing} ${
                                    tab === t.value
                                        ? "bg-[#1B3B2B] text-white"
                                        : "text-[#2B1D16]/70"
                                }`}
                            >
                                {t.label}
                                {t.value === "queue" && newIds.length > 0 && (
                                    <span
                                        role="status"
                                        className="rounded-full bg-[#B3261E] px-2 text-xs text-white tabular-nums"
                                    >
                                        {newIds.length} baru
                                    </span>
                                )}
                                {t.badge > 0 && (
                                    <span className="rounded-full bg-[#FFD98A] px-2 text-xs text-[#2B1D16] tabular-nums">
                                        {t.badge}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2 text-xs font-semibold">
                        {auth?.user?.role === "admin" && (
                            <Link
                                href="/admin"
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE3D9] px-4 py-2.5"
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={() => logoutRef.current.showModal()}
                            className={`inline-flex items-center gap-1.5 rounded-full border border-[#EAE3D9] px-4 py-2.5 ${focusRing}`}
                        >
                            <LogOut className="h-4 w-4" />
                            Keluar
                        </button>
                    </div>
                </header>

                {success && (
                    <div
                        role="status"
                        className="flex items-center gap-3 bg-[#1B3B2B] px-4 py-3 text-sm font-semibold text-white lg:px-6"
                    >
                        <CheckCircle2 className="h-5 w-5 text-[#FFD98A]" />
                        <span className="flex-1">{success}</span>
                        {flash?.receipt_id && (
                            <a
                                href={`/pos/orders/${flash.receipt_id}/receipt`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full bg-white px-4 py-2 text-xs text-[#1B3B2B]"
                            >
                                Cetak struk
                            </a>
                        )}
                        <button
                            type="button"
                            onClick={() => setSuccess("")}
                            aria-label="Tutup pesan"
                            className="p-1"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {tab === "pos" && (
                    <main className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[1fr_380px] lg:grid-rows-[minmax(0,1fr)]">
                        <section className="flex min-h-0 flex-1 flex-col pb-20 lg:pb-0">
                            <div className="space-y-3 px-4 pt-4 lg:px-6">
                                <label className="relative block">
                                    <span className="sr-only">Cari menu</span>
                                    <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#2B1D16]/45" />
                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari menu…"
                                        className={`h-11 w-full rounded-full border border-[#EAE3D9] bg-white pr-4 pl-10 text-sm ${focusRing}`}
                                    />
                                </label>
                                <div className="flex gap-2 overflow-x-auto pb-1">
                                    {[
                                        {
                                            id: "all",
                                            slug: "all",
                                            name: "Semua",
                                        },
                                        ...categories,
                                    ].map((cat) => (
                                        <button
                                            key={cat.id}
                                            type="button"
                                            aria-pressed={category === cat.slug}
                                            onClick={() =>
                                                setCategory(cat.slug)
                                            }
                                            className={`h-10 shrink-0 rounded-full px-4 text-xs font-semibold ${focusRing} ${
                                                category === cat.slug
                                                    ? "bg-[#2B1D16] text-white"
                                                    : "border border-[#EAE3D9] bg-white"
                                            }`}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid flex-1 auto-rows-max grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 lg:px-6 xl:grid-cols-4">
                                {visibleProducts.map((product) => {
                                    const count = qtyInCart(product.id);
                                    const soldOut =
                                        !product.is_available ||
                                        (product.track_stock &&
                                            product.stock <= count);
                                    return (
                                        <button
                                            key={product.id}
                                            type="button"
                                            disabled={soldOut}
                                            onClick={() => pickProduct(product)}
                                            className={`relative overflow-hidden rounded-2xl border bg-white text-left transition-transform active:scale-[0.98] disabled:opacity-45 motion-reduce:transform-none ${focusRing} ${
                                                count > 0
                                                    ? "border-[#1B3B2B]"
                                                    : "border-[#EAE3D9]"
                                            }`}
                                        >
                                            <div className="flex aspect-[4/3] items-center justify-center bg-[#EFE6D8]">
                                                {product.image ? (
                                                    <img
                                                        src={product.image}
                                                        alt=""
                                                        loading="lazy"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <Coffee className="h-8 w-8 text-[#2B1D16]/30" />
                                                )}
                                            </div>
                                            {count > 0 && (
                                                <span className="absolute top-2 right-2 inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#1B3B2B] px-2 text-xs font-bold text-white">
                                                    {count}
                                                </span>
                                            )}
                                            <div className="p-3">
                                                <p className="line-clamp-2 min-h-10 text-sm font-semibold">
                                                    {product.name}
                                                </p>
                                                <p className="mt-1 flex items-center justify-between gap-1 text-xs tabular-nums">
                                                    <span className="font-bold text-[#1B3B2B]">
                                                        {rupiah(product.price)}
                                                    </span>
                                                    {product.track_stock && (
                                                        <span className="text-[#2B1D16]/60">
                                                            Stok {product.stock}
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
                                {visibleProducts.length === 0 && (
                                    <p className="col-span-full py-10 text-center text-sm text-[#2B1D16]/60">
                                        Menu tidak ditemukan.
                                    </p>
                                )}
                            </div>
                        </section>

                        {!cartOpen && (
                            <button
                                type="button"
                                onClick={() => setCartOpen(true)}
                                className="fixed inset-x-4 bottom-4 z-30 flex h-14 items-center justify-between rounded-full bg-[#1B3B2B] px-6 text-sm font-semibold text-white shadow-lg lg:hidden"
                            >
                                <span className="flex items-center gap-2">
                                    <ShoppingBag className="h-5 w-5" /> Lihat
                                    pesanan ({itemCount})
                                </span>
                                <span className="tabular-nums">
                                    {rupiah(payable)}
                                </span>
                            </button>
                        )}

                        <form
                            onSubmit={submit}
                            className={`${cartOpen ? "fixed inset-0 z-40 flex" : "hidden"} min-h-0 flex-col border-l border-[#EAE3D9] bg-white lg:static lg:z-auto lg:flex`}
                        >
                            <div className="flex items-center justify-between px-5 pt-4">
                                <h2 className="font-serif text-xl font-semibold">
                                    Pesanan
                                </h2>
                                <div className="flex items-center gap-3 text-xs">
                                    {cart.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setCart([])}
                                            className="font-semibold text-[#8F3F22]"
                                        >
                                            Kosongkan
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => setCartOpen(false)}
                                        aria-label="Tutup pesanan"
                                        className="p-2 lg:hidden"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-3">
                                {cart.length === 0 ? (
                                    <div className="py-6 text-center text-sm text-[#2B1D16]/55">
                                        <ShoppingBag className="mx-auto mb-2 h-8 w-8 opacity-40" />
                                        Ketuk menu untuk menambahkan.
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-[#EAE3D9]">
                                        {cart.map((item) => (
                                            <li
                                                key={item.key}
                                                className="flex items-center gap-3 py-3"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-semibold">
                                                        {item.product.name}
                                                    </p>
                                                    {item.modifiers?.length >
                                                        0 && (
                                                        <p className="text-xs text-[#2B1D16]/60">
                                                            {item.modifiers
                                                                .map(
                                                                    (m) =>
                                                                        m.name,
                                                                )
                                                                .join(", ")}
                                                        </p>
                                                    )}
                                                    {item.notes && (
                                                        <p className="text-xs italic text-[#2B1D16]/60">
                                                            {item.notes}
                                                        </p>
                                                    )}
                                                    <p className="text-xs font-bold text-[#1B3B2B] tabular-nums">
                                                        {rupiah(
                                                            item.unit_total *
                                                                item.quantity,
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            changeQty(
                                                                item.key,
                                                                -1,
                                                            )
                                                        }
                                                        aria-label={`Kurangi ${item.product.name}`}
                                                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] ${focusRing}`}
                                                    >
                                                        {item.quantity === 1 ? (
                                                            <Trash2 className="h-4 w-4 text-[#8F3F22]" />
                                                        ) : (
                                                            <Minus className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                    <span className="w-7 text-center text-sm font-bold tabular-nums">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            changeQty(
                                                                item.key,
                                                                1,
                                                            )
                                                        }
                                                        disabled={
                                                            item.product
                                                                .track_stock &&
                                                            qtyInCart(
                                                                item.product.id,
                                                            ) >=
                                                                item.product
                                                                    .stock
                                                        }
                                                        aria-label={`Tambah ${item.product.name}`}
                                                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] disabled:opacity-35 ${focusRing}`}
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <div className="mt-3 space-y-3">
                                    <Segmented
                                        label="Tipe pesanan"
                                        options={ORDER_TYPES}
                                        value={orderType}
                                        onChange={setOrderType}
                                    />
                                    <div className="flex gap-2">
                                        <label className="flex-1 text-xs font-semibold">
                                            Nama panggilan
                                            <input
                                                value={customerName}
                                                onChange={(e) =>
                                                    setCustomerName(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Tamu Kedai"
                                                maxLength={120}
                                                className={inputClass}
                                            />
                                        </label>
                                        {orderType === "dine_in" && (
                                            <label className="w-24 text-xs font-semibold">
                                                Meja
                                                <input
                                                    value={tableNumber}
                                                    onChange={(e) =>
                                                        setTableNumber(
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Opsional"
                                                    maxLength={10}
                                                    className={inputClass}
                                                />
                                            </label>
                                        )}
                                    </div>
                                    <details className="rounded-xl border border-[#EAE3D9] px-3 py-2">
                                        <summary className="cursor-pointer py-1 text-xs font-semibold">
                                            No. HP, voucher, catatan
                                        </summary>
                                        <div className="space-y-2 pb-1">
                                            <label className="block text-xs">
                                                No. HP
                                                <input
                                                    type="tel"
                                                    value={customerPhone}
                                                    onChange={(e) =>
                                                        setCustomerPhone(
                                                            e.target.value,
                                                        )
                                                    }
                                                    maxLength={25}
                                                    className={inputClass}
                                                />
                                            </label>
                                            <label className="block text-xs">
                                                Kode voucher
                                                <input
                                                    value={voucherCode}
                                                    onChange={(e) =>
                                                        setVoucherCode(
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                    maxLength={40}
                                                    className={`${inputClass} font-mono`}
                                                />
                                            </label>
                                            <label className="block text-xs">
                                                Catatan
                                                <input
                                                    value={notes}
                                                    onChange={(e) =>
                                                        setNotes(e.target.value)
                                                    }
                                                    maxLength={400}
                                                    className={inputClass}
                                                />
                                            </label>
                                        </div>
                                    </details>
                                    <Segmented
                                        label="Metode bayar"
                                        options={PAYMENTS}
                                        value={paymentMethod}
                                        onChange={setPaymentMethod}
                                    />

                                    {paymentMethod === "cash" &&
                                        cart.length > 0 && (
                                            <div>
                                                <label className="block text-xs font-semibold">
                                                    Uang diterima (opsional)
                                                    <input
                                                        inputMode="numeric"
                                                        value={cash}
                                                        onChange={(e) =>
                                                            setCash(
                                                                e.target.value.replace(
                                                                    /\D/g,
                                                                    "",
                                                                ),
                                                            )
                                                        }
                                                        className={`${inputClass} tabular-nums`}
                                                    />
                                                </label>
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {[
                                                        ...new Set([
                                                            payable,
                                                            50000,
                                                            100000,
                                                            200000,
                                                        ]),
                                                    ]
                                                        .filter(
                                                            (v) => v >= payable,
                                                        )
                                                        .map((v) => (
                                                            <button
                                                                key={v}
                                                                type="button"
                                                                onClick={() =>
                                                                    setCash(
                                                                        String(
                                                                            v,
                                                                        ),
                                                                    )
                                                                }
                                                                className={`h-9 rounded-full border border-[#EAE3D9] px-3 text-xs font-semibold tabular-nums ${focusRing}`}
                                                            >
                                                                {v === payable
                                                                    ? "Uang pas"
                                                                    : rupiah(v)}
                                                            </button>
                                                        ))}
                                                </div>
                                            </div>
                                        )}
                                </div>
                            </div>

                            <div className="border-t border-[#EAE3D9] px-5 py-4">
                                {Object.keys(errors ?? {}).length > 0 && (
                                    <div
                                        role="alert"
                                        className="mb-3 rounded-xl bg-red-50 p-3 text-xs text-red-700"
                                    >
                                        {Object.values(errors).map((err, i) => (
                                            <p key={i}>{err}</p>
                                        ))}
                                    </div>
                                )}
                                <PriceBreakdown
                                    data={quote}
                                    totalLabel="Total"
                                />
                                {pending && (
                                    <p className="mt-1 text-xs text-[#2B1D16]/60">
                                        Menghitung voucher…
                                    </p>
                                )}
                                {quote.voucher_error && (
                                    <p
                                        role="alert"
                                        className="mt-1 text-xs font-medium text-red-700"
                                    >
                                        {quote.voucher_error}
                                    </p>
                                )}
                                {failed && (
                                    <p className="mt-1 text-xs text-red-700">
                                        Voucher belum bisa dihitung. Coba ketik
                                        ulang kodenya.
                                    </p>
                                )}
                                {paymentMethod === "cash" &&
                                    cash !== "" &&
                                    cart.length > 0 &&
                                    !blocked && (
                                        <p
                                            className={`mt-1 flex justify-between text-sm font-semibold tabular-nums ${short ? "text-red-700" : "text-[#1B3B2B]"}`}
                                        >
                                            <span>
                                                {short
                                                    ? "Uang kurang"
                                                    : "Kembalian"}
                                            </span>
                                            <span>
                                                {rupiah(
                                                    Math.abs(
                                                        received - payable,
                                                    ),
                                                )}
                                            </span>
                                        </p>
                                    )}
                                <button
                                    type="submit"
                                    disabled={
                                        cart.length === 0 ||
                                        submitting ||
                                        short ||
                                        blocked
                                    }
                                    className={`mt-3 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#1B3B2B] text-sm font-semibold text-white disabled:opacity-40 ${focusRing}`}
                                >
                                    <Check className="h-4 w-4" />
                                    {submitting
                                        ? "Memproses…"
                                        : "Bayar & masuk antrean"}
                                </button>
                            </div>
                        </form>
                    </main>
                )}

                {tab === "queue" && (
                    <main className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 md:overflow-hidden lg:px-6">
                        <div className="grid gap-4 md:min-h-0 md:flex-1 md:grid-cols-3 md:grid-rows-[minmax(0,1fr)]">
                            {columns.map((col) => (
                                <section
                                    key={col.key}
                                    className="flex flex-col rounded-3xl bg-[#EFE6D8]/60 p-3 md:min-h-0"
                                >
                                    <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-bold">
                                        <span
                                            className={`h-2.5 w-2.5 rounded-full ${col.dot}`}
                                        />
                                        {col.title}
                                        <span className="ml-auto tabular-nums">
                                            {col.orders.length}
                                        </span>
                                    </h2>
                                    <div className="space-y-3 md:min-h-0 md:flex-1 md:overflow-y-auto">
                                        {col.orders.map((order) => (
                                            <QueueCard
                                                key={order.id}
                                                order={order}
                                                isNew={newIds.includes(
                                                    order.id,
                                                )}
                                                onSeen={markSeen}
                                            />
                                        ))}
                                        {col.orders.length === 0 && (
                                            <p className="py-6 text-center text-xs text-[#2B1D16]/50">
                                                Kosong
                                            </p>
                                        )}
                                    </div>
                                </section>
                            ))}
                        </div>

                        {done.length > 0 && (
                            <details className="mt-3 max-h-[40%] shrink-0 overflow-y-auto rounded-2xl border border-[#EAE3D9] bg-white px-4 py-3">
                                <summary className="cursor-pointer text-sm font-semibold">
                                    Selesai &amp; batal ({done.length})
                                </summary>
                                <ul className="mt-2 divide-y divide-[#EAE3D9] text-sm">
                                    {done.map((o) => (
                                        <li
                                            key={o.id}
                                            className="flex justify-between gap-3 py-2"
                                        >
                                            <span>
                                                {queueLabel(o.queue_number)} ·{" "}
                                                {o.customer_name}
                                            </span>
                                            <span className="flex items-center gap-3 text-xs text-[#2B1D16]/60">
                                                {o.order_status === "cancelled"
                                                    ? "Batal"
                                                    : "Selesai"}
                                                {o.order_status !==
                                                    "cancelled" && (
                                                    <a
                                                        href={`/pos/orders/${o.id}/receipt`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="font-semibold text-[#1B3B2B] underline"
                                                    >
                                                        Struk
                                                    </a>
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        )}
                    </main>
                )}
            </div>

            <LogoutDialog
                ref={logoutRef}
                message={
                    cart.length > 0
                        ? "Pesanan yang belum dibayar di keranjang akan hilang."
                        : "Kamu perlu masuk lagi untuk membuka kasir."
                }
            />

            <CustomizeSheet
                product={customizing}
                onClose={() => setCustomizing(null)}
                onAddToCart={addToCart}
            />
        </>
    );
}
