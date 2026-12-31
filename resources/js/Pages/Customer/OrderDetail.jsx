import { BrandLogo } from "../../Components/BrandLogo";
import { useEffect } from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import { PriceBreakdown } from "../../Components/PriceBreakdown";
import { NotificationBell } from "../../Components/NotificationBell";
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    Clock,
    Coffee,
    PackageCheck,
    ReceiptText,
    Star,
} from "lucide-react";

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

const TYPE_LABELS = {
    dine_in: "Makan di Sini",
    takeaway: "Bawa Pulang",
    delivery: "Antar Mandiri",
};

const METHOD_LABELS = {
    cash: "Tunai",
    qris_manual: "QRIS",
    transfer_manual: "Transfer Bank",
};

const PAYMENT_LABELS = {
    unpaid: "Belum Dibayar",
    pending_verification: "Menunggu Verifikasi",
    paid: "Lunas",
    refunded: "Dikembalikan",
    cancelled: "Dibatalkan",
};

const ORDER_STEPS = [
    { value: "pending", label: "Dipesan", icon: ReceiptText },
    { value: "processing", label: "Diracik", icon: Coffee },
    { value: "ready", label: "Siap", icon: PackageCheck },
    { value: "completed", label: "Selesai", icon: Check },
];

const formatTime = (value) =>
    value
        ? new Date(value).toLocaleString("id-ID", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
          })
        : null;

const formatStep = (value, orderedAt) => {
    if (!value) return null;
    return new Date(value).toDateString() === new Date(orderedAt).toDateString()
        ? new Date(value).toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
          })
        : formatTime(value);
};

export default function OrderDetail({ order, paymentDriver, demoMode }) {
    const { auth, flash } = usePage().props;
    const isStaff =
        auth?.user?.role === "admin" || auth?.user?.role === "kasir";

    const proofForm = useForm({
        proof_note: order.payment_proof_note ?? "",
        proof_file: null,
    });

    const reviewForm = useForm({
        rating: order.review?.rating ?? 0,
        quote: order.review?.quote ?? "",
    });

    const submitProof = (e) => {
        e.preventDefault();
        proofForm.post(`/orders/${order.id}/proof`, {
            forceFormData: true,
        });
    };

    const switchMethod = (paymentMethod) => {
        router.post(`/orders/${order.id}/pay`, {
            payment_method: paymentMethod,
        });
    };

    // Status dan waktu di halaman ini ikut berubah tanpa refresh manual.
    const finished = ["completed", "cancelled"].includes(order.order_status);
    useEffect(() => {
        if (finished) {
            return undefined;
        }
        const timer = setInterval(() => {
            if (document.visibilityState === "visible") {
                router.reload({ only: ["order"] });
            }
        }, 15000);
        return () => clearInterval(timer);
    }, [finished]);

    const delivery = order.order_type === "delivery";
    const stepTimes = [
        order.created_at,
        order.paid_at,
        order.ready_at,
        order.completed_at,
    ];

    const stepIndex = ORDER_STEPS.findIndex(
        (step) => step.value === order.order_status,
    );

    return (
        <>
            <Head title={`Pesanan ${order.order_number}`} />
            <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                <header className="border-b border-[#EAE3D9] bg-white">
                    <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4 sm:px-6">
                        <Link
                            href="/orders"
                            aria-label="Kembali ke riwayat pesanan"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <BrandLogo href="/menu" />
                        <div>
                            <h1 className="font-serif text-lg font-semibold text-[#2B1D16] sm:text-xl">
                                Detail Pesanan
                            </h1>
                            <p className="font-mono text-sm text-[#2B1D16]/65">
                                {order.order_number}
                            </p>
                            <p className="text-xs text-[#2B1D16]/65">
                                {new Date(order.created_at).toLocaleDateString(
                                    "id-ID",
                                    {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    },
                                )}
                            </p>
                        </div>
                        <div className="ml-auto">
                            <NotificationBell />
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-3xl p-4 sm:px-6">
                    {flash?.success && (
                        <div className="mb-4 rounded-3xl border border-[#1B3B2B]/20 bg-[#1B3B2B]/10 px-4 py-3 text-sm font-medium text-[#1B3B2B]">
                            {flash.success}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="rounded-3xl bg-[#1B3B2B] p-5 text-[#FAF7F2]">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm text-[#EFE6D8]/80">
                                        Status Pembayaran
                                    </p>
                                    <p className="mt-1 font-serif text-2xl font-semibold text-[#FFD98A]">
                                        {PAYMENT_LABELS[order.payment_status] ??
                                            order.payment_status}
                                    </p>
                                </div>
                                {order.queue_number && (
                                    <div className="text-right">
                                        <p className="text-sm text-[#EFE6D8]/80">
                                            No. antrean
                                        </p>
                                        <p className="mt-1 font-serif text-2xl font-semibold tabular-nums">
                                            #
                                            {String(
                                                order.queue_number,
                                            ).padStart(3, "0")}
                                        </p>
                                    </div>
                                )}
                            </div>
                            {order.order_status === "cancelled" ? (
                                <div className="mt-4 text-sm">
                                    <p className="font-semibold">
                                        Pesanan dibatalkan.
                                    </p>
                                    <p className="mt-1 text-sm text-[#EFE6D8]/80 tabular-nums">
                                        Dipesan {formatTime(order.created_at)}
                                        {order.cancelled_at &&
                                            ` · dibatalkan ${formatTime(order.cancelled_at)}`}
                                    </p>
                                </div>
                            ) : (
                                <ol className="mt-5 grid grid-cols-4 text-center text-xs sm:text-sm font-semibold">
                                    {ORDER_STEPS.map((step, i) => {
                                        const Icon = step.icon;
                                        const reached = i <= stepIndex;
                                        return (
                                            <li
                                                key={step.value}
                                                aria-current={
                                                    i === stepIndex
                                                        ? "step"
                                                        : undefined
                                                }
                                                className="relative flex flex-col items-center gap-1.5"
                                            >
                                                {i > 0 && (
                                                    <span
                                                        className={`absolute top-5 right-1/2 h-0.5 w-full ${reached ? "bg-[#FFD98A]" : "bg-[#FAF7F2]/20"}`}
                                                    />
                                                )}
                                                <span
                                                    className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full ${reached ? "bg-[#FFD98A] text-[#2B1D16]" : "bg-[#2F4C3D]"}`}
                                                >
                                                    <Icon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span
                                                    className={
                                                        reached
                                                            ? ""
                                                            : "text-[#EFE6D8]/70"
                                                    }
                                                >
                                                    {delivery &&
                                                    step.value === "ready"
                                                        ? "Diantar"
                                                        : step.label}
                                                </span>
                                                <span className="min-h-4 px-1 text-xs leading-4 font-normal text-[#EFE6D8]/80 tabular-nums">
                                                    {reached &&
                                                        formatStep(
                                                            stepTimes[i],
                                                            order.created_at,
                                                        )}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ol>
                            )}
                            <dl className="mt-3 space-y-1.5 border-t border-[#FAF7F2]/15 pt-3 text-sm tabular-nums">
                                {order.channel !== "pos" &&
                                    (order.proof_submitted_at ||
                                        ["unpaid", "cancelled"].includes(
                                            order.payment_status,
                                        )) && (
                                        <div className="flex justify-between gap-3">
                                            <dt className="text-[#EFE6D8]/80">
                                                Bukti pembayaran dikirim
                                            </dt>
                                            <dd>
                                                {formatTime(
                                                    order.proof_submitted_at,
                                                ) ?? "belum"}
                                            </dd>
                                        </div>
                                    )}
                                <div className="flex justify-between gap-3">
                                    <dt className="text-[#EFE6D8]/80">
                                        Pembayaran diterima
                                    </dt>
                                    <dd>
                                        {formatTime(order.paid_at) ?? "belum"}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {order.payment_status !== "paid" &&
                            order.payment_status !== "cancelled" && (
                                <div className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-4">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-semibold text-[#2B1D16]">
                                            Pembayaran (
                                            {paymentDriver === "sandbox"
                                                ? "DOKU Sandbox"
                                                : "Manual"}
                                            )
                                        </span>
                                        {order.expires_at &&
                                            order.payment_status ===
                                                "unpaid" && (
                                                <span className="inline-flex items-center gap-1 text-[#C47344] tabular-nums">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    Batas:{" "}
                                                    {new Date(
                                                        order.expires_at,
                                                    ).toLocaleTimeString(
                                                        "id-ID",
                                                    )}
                                                </span>
                                            )}
                                    </div>

                                    <div className="flex items-baseline justify-between rounded-2xl bg-[#FAF7F2] px-3 py-2.5">
                                        <span className="text-sm text-[#2B1D16]/70">
                                            Total Bayar
                                        </span>
                                        <span className="text-xl font-bold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(order.total_amount)}
                                        </span>
                                    </div>

                                    {paymentDriver === "sandbox" &&
                                    order.payment_url ? (
                                        <div className="rounded-xl bg-[#FAF7F2] p-3 text-sm">
                                            <p className="text-[#2B1D16]/75">
                                                Ref:{" "}
                                                <span className="font-mono font-semibold">
                                                    {order.payment_reference}
                                                </span>
                                            </p>
                                            <a
                                                href={order.payment_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-2 inline-block rounded-full bg-[#1B3B2B] px-4 py-2 font-semibold text-white"
                                            >
                                                Buka Checkout DOKU Sandbox
                                            </a>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex gap-2 text-sm">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        switchMethod(
                                                            "qris_manual",
                                                        )
                                                    }
                                                    className={`rounded-full px-3 py-1.5 font-semibold ${
                                                        order.payment_method ===
                                                        "qris_manual"
                                                            ? "bg-[#1B3B2B] text-white"
                                                            : "border border-[#EAE3D9] bg-[#FAF7F2]"
                                                    }`}
                                                >
                                                    QRIS Statis
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        switchMethod(
                                                            "transfer_manual",
                                                        )
                                                    }
                                                    className={`rounded-full px-3 py-1.5 font-semibold ${
                                                        order.payment_method ===
                                                        "transfer_manual"
                                                            ? "bg-[#1B3B2B] text-white"
                                                            : "border border-[#EAE3D9] bg-[#FAF7F2]"
                                                    }`}
                                                >
                                                    Transfer Bank
                                                </button>
                                            </div>

                                            <form
                                                onSubmit={submitProof}
                                                className="space-y-2.5 pt-1"
                                            >
                                                <input
                                                    type="text"
                                                    placeholder="Catatan bukti bayar (misal: BCA a.n. Nadia)"
                                                    value={
                                                        proofForm.data
                                                            .proof_note
                                                    }
                                                    onChange={(e) =>
                                                        proofForm.setData(
                                                            "proof_note",
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                                />
                                                {!demoMode && (
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={(e) =>
                                                            proofForm.setData(
                                                                "proof_file",
                                                                e.target
                                                                    .files?.[0] ??
                                                                    null,
                                                            )
                                                        }
                                                        className="block w-full text-sm"
                                                    />
                                                )}
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        proofForm.processing
                                                    }
                                                    className="w-full rounded-full bg-[#C47344] px-4 py-2 text-sm font-semibold text-white"
                                                >
                                                    {order.payment_status ===
                                                    "pending_verification"
                                                        ? "Perbarui Bukti Pembayaran"
                                                        : "Kirim Konfirmasi Pembayaran"}
                                                </button>
                                            </form>
                                        </>
                                    )}
                                </div>
                            )}

                        {isStaff && (
                            <div className="space-y-2 rounded-3xl border border-[#1B3B2B]/30 bg-[#1B3B2B]/5 p-4">
                                <p className="text-sm font-semibold text-[#1B3B2B]">
                                    Kontrol Staf (Admin/Kasir)
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {order.payment_status !== "paid" && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.patch(
                                                    `/staff/orders/${order.id}/verify-payment`,
                                                )
                                            }
                                            className="inline-flex items-center gap-1 rounded-full bg-[#1B3B2B] px-3 py-1.5 text-sm font-semibold text-white"
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Verifikasi Lunas
                                        </button>
                                    )}
                                    {order.order_type === "delivery" &&
                                        [
                                            "preparing",
                                            "out_for_delivery",
                                            "completed",
                                            "cancelled",
                                        ].map((status) => (
                                            <button
                                                key={status}
                                                type="button"
                                                onClick={() =>
                                                    router.patch(
                                                        `/staff/orders/${order.id}/delivery-status`,
                                                        {
                                                            delivery_status:
                                                                status,
                                                        },
                                                    )
                                                }
                                                className="rounded-full border border-[#EAE3D9] bg-white px-3 py-1.5 text-sm font-semibold"
                                            >
                                                {status}
                                            </button>
                                        ))}
                                </div>
                            </div>
                        )}

                        <div className="space-y-3 rounded-3xl border border-[#EAE3D9] bg-white p-4">
                            <h2 className="font-serif text-base font-semibold text-[#2B1D16]">
                                Rincian Pesanan
                            </h2>
                            {order.items?.map((item) => (
                                <div
                                    key={item.id}
                                    className="border-t border-[#EAE3D9] pt-3 text-sm"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-semibold text-[#2B1D16]">
                                            {item.quantity}x {item.product_name}
                                        </p>
                                        <span className="font-semibold text-[#1B3B2B] tabular-nums">
                                            {formatRupiah(item.line_total)}
                                        </span>
                                    </div>
                                    <ul className="mt-1 space-y-0.5 text-[#2B1D16]/65 tabular-nums">
                                        <li>
                                            Harga dasar{" "}
                                            {formatRupiah(item.unit_price)}
                                        </li>
                                        {item.modifiers?.map((m) => (
                                            <li key={m.id}>
                                                {m.modifier_name}{" "}
                                                {m.price_delta < 0 ? "−" : "+"}
                                                {formatRupiah(
                                                    Math.abs(m.price_delta),
                                                )}
                                            </li>
                                        ))}
                                        {item.quantity > 1 && (
                                            <li>
                                                {item.quantity} ×{" "}
                                                {formatRupiah(
                                                    item.line_total /
                                                        item.quantity,
                                                )}
                                            </li>
                                        )}
                                    </ul>
                                    {item.notes && (
                                        <p className="mt-1 font-medium text-[#8F3F22]">
                                            Catatan: {item.notes}
                                        </p>
                                    )}
                                </div>
                            ))}

                            <p className="rounded-xl bg-[#F1E4CF] px-3 py-2 text-sm">
                                <span className="font-semibold">
                                    Catatan pesanan:
                                </span>{" "}
                                {order.notes || "tidak ada"}
                            </p>

                            <div className="border-t border-[#EAE3D9] pt-3">
                                <PriceBreakdown
                                    data={{
                                        ...order,
                                        voucher_discount:
                                            order.voucher_discount || 0,
                                    }}
                                    totalLabel={
                                        order.payment_status === "paid"
                                            ? "Total Dibayar"
                                            : "Total Bayar"
                                    }
                                />
                                {METHOD_LABELS[order.payment_method] && (
                                    <p className="mt-2 flex justify-between text-sm text-[#2B1D16]/70">
                                        <span>Metode bayar</span>
                                        <span className="font-semibold">
                                            {
                                                METHOD_LABELS[
                                                    order.payment_method
                                                ]
                                            }
                                        </span>
                                    </p>
                                )}
                                {order.discount_amount > 0 && (
                                    <p className="mt-2 rounded-xl bg-[#E3EADB] px-3 py-2 text-sm font-semibold text-[#1B3B2B]">
                                        Kamu hemat{" "}
                                        {formatRupiah(order.discount_amount)}
                                    </p>
                                )}
                            </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-3xl border border-[#EAE3D9] bg-white p-4 text-sm">
                            {[
                                ["Pemesan", order.customer_name],
                                ["No. HP", order.customer_phone],
                                [
                                    "Tipe",
                                    TYPE_LABELS[order.order_type] ??
                                        order.order_type,
                                ],
                                [
                                    "Waktu pesan",
                                    order.created_at &&
                                        new Date(
                                            order.created_at,
                                        ).toLocaleString("id-ID", {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        }),
                                ],
                            ]
                                .filter(([, value]) => value)
                                .map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-[#2B1D16]/60">
                                            {label}
                                        </dt>
                                        <dd className="font-semibold">
                                            {value}
                                        </dd>
                                    </div>
                                ))}
                        </dl>

                        {order.order_status === "completed" &&
                            auth?.user?.id === order.user_id && (
                                <div className="mt-4 rounded-3xl border border-[#EAE3D9] bg-white p-4">
                                    <h2 className="flex items-center gap-1.5 font-serif text-base font-semibold text-[#2B1D16]">
                                        <Star className="h-4 w-4 fill-[#C47344] text-[#C47344]" />
                                        {order.review
                                            ? "Ulasan Anda"
                                            : "Beri Ulasan Pesanan"}
                                    </h2>
                                    {order.review ? (
                                        <div className="mt-2 text-sm text-[#2B1D16]/75">
                                            <p className="font-semibold">
                                                Rating: {order.review.rating}/5
                                            </p>
                                            <p className="mt-1">
                                                &ldquo;{order.review.quote}
                                                &rdquo;
                                            </p>
                                            <p className="mt-1 text-xs sm:text-sm text-[#C47344]">
                                                {order.review.is_approved
                                                    ? "Sudah dikurasi untuk Landing Page."
                                                    : "Menunggu kurasi admin."}
                                            </p>
                                        </div>
                                    ) : (
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                reviewForm.post(
                                                    `/orders/${order.id}/review`,
                                                );
                                            }}
                                            className="mt-3 space-y-2.5"
                                        >
                                            <fieldset className="flex justify-center gap-1">
                                                <legend className="sr-only">
                                                    Beri rating
                                                </legend>
                                                {[1, 2, 3, 4, 5].map((n) => (
                                                    <label
                                                        key={n}
                                                        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full has-focus-visible:ring-2 has-focus-visible:ring-[#1B3B2B]"
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="rating"
                                                            value={n}
                                                            checked={
                                                                reviewForm.data
                                                                    .rating ===
                                                                n
                                                            }
                                                            onChange={() =>
                                                                reviewForm.setData(
                                                                    "rating",
                                                                    n,
                                                                )
                                                            }
                                                            className="sr-only"
                                                        />
                                                        <span className="sr-only">
                                                            {n} bintang
                                                        </span>
                                                        <Star
                                                            aria-hidden="true"
                                                            className={`h-8 w-8 ${n <= reviewForm.data.rating ? "fill-[#C47344] text-[#C47344]" : "fill-[#EAE3D9] text-[#B8AFA4]"}`}
                                                        />
                                                    </label>
                                                ))}
                                            </fieldset>
                                            <textarea
                                                rows={3}
                                                placeholder="Bagikan pengalaman kopi atau pastry Anda..."
                                                value={reviewForm.data.quote}
                                                onChange={(e) =>
                                                    reviewForm.setData(
                                                        "quote",
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-2 text-sm"
                                                required
                                            />
                                            <button
                                                type="submit"
                                                disabled={
                                                    reviewForm.processing ||
                                                    reviewForm.data.rating === 0
                                                }
                                                className="w-full rounded-full bg-[#1B3B2B] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                            >
                                                Kirim Ulasan
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}
                    </div>
                </main>
            </div>
        </>
    );
}
