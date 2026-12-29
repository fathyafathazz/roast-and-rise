import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function BestSellerShowcase({ items }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const shouldReduceMotion = useReducedMotion();

    if (!items || items.length === 0) {
        return null;
    }

    const total = items.length;
    const prevIndex = (activeIndex - 1 + total) % total;
    const nextIndex = (activeIndex + 1) % total;

    const active = items[activeIndex];
    const prevItem = items[prevIndex];
    const nextItem = items[nextIndex];

    const motionTransition = shouldReduceMotion
        ? { duration: 0.01 }
        : { duration: 0.35, ease: [0.22, 1, 0.36, 1] };

    return (
        <section
            id="best-seller"
            className="relative overflow-hidden bg-[#FAF7F2] py-20 sm:py-24"
        >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
                {/* Editorial Section Header */}
                <div className="mb-12 flex flex-col items-start justify-between gap-4 border-b border-[#EAE3D9] pb-6 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#C47344] uppercase">
                            Menu Pilihan · Seduh Harian
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#2B1D16] sm:text-4xl">
                            Racikan Paling Dicari
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-relaxed text-[#2B1D16]/75">
                        Preview kurasi minuman terlaris kami. Pemesanan daring dan kustomisasi racikan akan hadir pada fase berikutnya.
                    </p>
                </div>

                {/* Main Showcase Composition (inspired by 04-best-seller-layout-only, without cart stepper/franchise) */}
                <div className="relative rounded-3xl border border-[#EAE3D9] bg-white px-6 pt-10 pb-8 sm:px-10 sm:pt-12 sm:pb-10">
                    <div className="grid items-center gap-10 lg:grid-cols-12">
                        {/* Left Info Column */}
                        <div className="lg:col-span-5">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={active.id}
                                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
                                    transition={motionTransition}
                                >
                                    <span className="inline-flex items-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#1B3B2B]">
                                        {active.category} · {active.badge}
                                    </span>

                                    <h3 className="mt-4 font-serif text-3xl leading-tight font-semibold text-[#2B1D16] sm:text-4xl">
                                        {active.name}
                                    </h3>

                                    <p className="mt-3 text-sm leading-relaxed text-[#2B1D16]/75 sm:text-base">
                                        {active.description}
                                    </p>

                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {active.notes.map((note) => (
                                            <span
                                                key={note}
                                                className="rounded-full bg-[#EFE6D8] px-3 py-1 text-xs font-medium text-[#2B1D16]"
                                            >
                                                {note}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="mt-7 flex items-baseline gap-4">
                                        <span className="font-sans text-2xl font-bold text-[#1B3B2B] tabular-nums sm:text-3xl">
                                            {formatRupiah(active.price)}
                                        </span>
                                        <span className="inline-flex items-center gap-1 text-sm font-medium text-[#2B1D16]/70 tabular-nums">
                                            <Star className="h-4 w-4 fill-[#C47344] text-[#C47344]" />
                                            {active.rating} / 5.0
                                        </span>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Navigation Controls */}
                            <div className="mt-8 flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setActiveIndex(prevIndex)}
                                    aria-label="Menu sebelumnya"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] text-[#2B1D16] transition-colors hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-white"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveIndex(nextIndex)}
                                    aria-label="Menu berikutnya"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] text-[#2B1D16] transition-colors hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-white"
                                >
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                                <div className="ml-2 flex items-center gap-2">
                                    {items.map((item, idx) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setActiveIndex(idx)}
                                            aria-label={`Pilih ${item.name}`}
                                            className={`h-2 rounded-full transition-all ${
                                                idx === activeIndex
                                                    ? 'w-6 bg-[#1B3B2B]'
                                                    : 'w-2 bg-[#EAE3D9] hover:bg-[#C47344]/60'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Showcase Stage with Deep Forest Arch */}
                        <div className="relative lg:col-span-7">
                            <div className="relative mx-auto flex max-w-xl flex-col items-center pt-4">
                                {/* Deep Forest Arched Backdrop */}
                                <div
                                    className="absolute inset-x-4 bottom-0 h-56 rounded-t-[180px] bg-[#1B3B2B] sm:h-64"
                                    aria-hidden="true"
                                />

                                <div className="relative z-10 grid w-full grid-cols-3 items-end gap-3 px-2 pb-6 sm:gap-6 sm:px-6">
                                    {/* Left Adjacent Preview */}
                                    <button
                                        type="button"
                                        onClick={() => setActiveIndex(prevIndex)}
                                        className="group flex flex-col items-center text-center focus:outline-none"
                                    >
                                        <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#FAF7F2] bg-[#EFE6D8] transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32">
                                            <img
                                                src={prevItem.image}
                                                alt={prevItem.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <span className="mt-2.5 line-clamp-1 text-xs font-medium text-[#FAF7F2]/90 sm:text-sm">
                                            {prevItem.name}
                                        </span>
                                    </button>

                                    {/* Center Active Featured Item */}
                                    <div className="flex flex-col items-center text-center">
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={active.id}
                                                initial={
                                                    shouldReduceMotion
                                                        ? { opacity: 1 }
                                                        : { opacity: 0, scale: 0.94, y: 8 }
                                                }
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={
                                                    shouldReduceMotion
                                                        ? { opacity: 1 }
                                                        : { opacity: 0, scale: 0.94, y: -8 }
                                                }
                                                transition={motionTransition}
                                                className="relative flex flex-col items-center"
                                            >
                                                <div className="relative h-36 w-36 overflow-hidden rounded-full border-4 border-[#FAF7F2] bg-[#FAF7F2] sm:h-48 sm:w-48">
                                                    <img
                                                        src={active.image}
                                                        alt={active.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-3 py-1 text-xs font-semibold text-[#2B1D16] tabular-nums">
                                                    <Star className="h-3.5 w-3.5 fill-[#C47344] text-[#C47344]" />
                                                    {active.rating}
                                                </span>
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>

                                    {/* Right Adjacent Preview */}
                                    <button
                                        type="button"
                                        onClick={() => setActiveIndex(nextIndex)}
                                        className="group flex flex-col items-center text-center focus:outline-none"
                                    >
                                        <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#FAF7F2] bg-[#EFE6D8] transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32">
                                            <img
                                                src={nextItem.image}
                                                alt={nextItem.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <span className="mt-2.5 line-clamp-1 text-xs font-medium text-[#FAF7F2]/90 sm:text-sm">
                                            {nextItem.name}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
