import { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'framer-motion';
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
    const showcaseRef = useRef(null);
    const lastSwitchAtRef = useRef(0);
    const manualLockUntilRef = useRef(0);

    const { scrollYProgress } = useScroll({
        target: showcaseRef,
        offset: ['start end', 'end start'],
    });

    const ringParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);
    const accentParallaxY = useTransform(scrollYProgress, [0, 1], [20, -20]);

    useMotionValueEvent(scrollYProgress, 'change', (latest) => {
        if (shouldReduceMotion || !items || items.length < 2) {
            return;
        }

        const now = Date.now();
        if (now < manualLockUntilRef.current || now - lastSwitchAtRef.current < 650) {
            return;
        }

        // Only switch gently while the showcase is centered in the viewport
        if (latest < 0.34 || latest > 0.66) {
            return;
        }

        const normalized = (latest - 0.34) / 0.32;
        const targetIndex = Math.min(items.length - 1, Math.max(0, Math.floor(normalized * items.length)));

        if (targetIndex !== activeIndex) {
            lastSwitchAtRef.current = now;
            setActiveIndex(targetIndex);
        }
    });

    if (!items || items.length === 0) {
        return null;
    }

    const total = items.length;
    const prevIndex = (activeIndex - 1 + total) % total;
    const nextIndex = (activeIndex + 1) % total;
    const active = items[activeIndex];

    const selectSlide = (idx) => {
        manualLockUntilRef.current = Date.now() + 1800;
        lastSwitchAtRef.current = Date.now();
        setActiveIndex(idx);
    };

    const textTransition = shouldReduceMotion
        ? { duration: 0.01 }
        : { duration: 0.35, ease: [0.22, 1, 0.36, 1] };

    const plateTransition = shouldReduceMotion
        ? { duration: 0.01 }
        : { duration: 0.55, ease: [0.22, 1, 0.36, 1] };

    return (
        <section
            ref={showcaseRef}
            id="best-seller"
            className="relative overflow-hidden py-20 transition-colors duration-500 sm:py-24"
            style={{ backgroundColor: active.tint || '#FAF7F2' }}
        >
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
                {/* Editorial Section Header */}
                <motion.div
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 14 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[#EAE3D9] pb-6 sm:flex-row sm:items-end"
                >
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#C47344] uppercase">
                            Kurasi Harian · Bakery &amp; Bar
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#2B1D16] sm:text-4xl">
                            Sajian Pilihan Hari Ini
                        </h2>
                    </div>
                    <p className="max-w-md text-sm leading-relaxed text-[#2B1D16]/75">
                        Perpaduan pastry artisan dan racikan espresso maupun matcha unggulan yang disiapkan segar setiap pagi.
                    </p>
                </motion.div>

                {/* Unified Sugo-style Showcase */}
                <motion.div
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 18 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="relative overflow-hidden rounded-3xl border border-[#EAE3D9] bg-white/90 px-6 py-10 sm:px-10 sm:py-12"
                >
                    <div className="grid items-center gap-10 lg:grid-cols-12">
                        {/* Left Editorial Copy Column */}
                        <div className="lg:col-span-6">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={active.id}
                                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
                                    transition={textTransition}
                                >
                                    <span
                                        className="inline-flex items-center rounded-full border border-[#EAE3D9] px-3 py-1 text-xs font-semibold"
                                        style={{
                                            backgroundColor: active.tint || '#FAF7F2',
                                            color: active.accent || '#1B3B2B',
                                        }}
                                    >
                                        {active.category} · {active.badge}
                                    </span>

                                    <h3 className="mt-4 font-serif text-3xl leading-tight font-semibold text-[#2B1D16] sm:text-4xl">
                                        {active.name}
                                    </h3>

                                    <p className="mt-3 text-sm leading-relaxed text-[#2B1D16]/75 sm:text-base">
                                        {active.description}
                                    </p>

                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {active.notes?.map((note) => (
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

                            {/* Slide Controls + Squircle Thumbnail Previews */}
                            <div className="mt-8 flex flex-wrap items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => selectSlide(prevIndex)}
                                    aria-label="Sajian sebelumnya"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] text-[#2B1D16] transition-colors hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-white"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => selectSlide(nextIndex)}
                                    aria-label="Sajian berikutnya"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE3D9] bg-[#FAF7F2] text-[#2B1D16] transition-colors hover:border-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-white"
                                >
                                    <ArrowRight className="h-4 w-4" />
                                </button>

                                <div className="ml-1 flex flex-wrap items-center gap-2.5">
                                    {items.map((item, idx) => {
                                        const isActive = idx === activeIndex;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => selectSlide(idx)}
                                                aria-label={`Pilih ${item.name}`}
                                                aria-pressed={isActive}
                                                className={`group relative h-12 w-12 overflow-hidden rounded-2xl border-2 bg-[#FAF7F2] p-1 transition-all sm:h-14 sm:w-14 ${
                                                    isActive
                                                        ? 'scale-105 border-[#1B3B2B] ring-2 ring-[#C47344]/35'
                                                        : 'border-[#EAE3D9] opacity-75 hover:border-[#C47344] hover:opacity-100'
                                                }`}
                                            >
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="h-full w-full object-contain"
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right Plate / Glass Rotating Stage with Subtle Ambient Decor */}
                        <div className="relative flex min-h-[320px] items-center justify-center lg:col-span-6 sm:min-h-[380px]">
                            {/* Ambient Ring Outlines */}
                            <motion.div
                                aria-hidden="true"
                                style={shouldReduceMotion ? undefined : { y: ringParallaxY }}
                                className="pointer-events-none absolute h-72 w-72 rounded-full border border-dashed border-[#C47344]/30 sm:h-[340px] sm:w-[340px]"
                            />
                            <motion.div
                                aria-hidden="true"
                                style={{
                                    ...(shouldReduceMotion ? {} : { y: accentParallaxY }),
                                    backgroundColor:
                                        active.accent === '#C47344'
                                            ? 'rgba(196, 115, 68, 0.12)'
                                            : 'rgba(27, 59, 43, 0.10)',
                                }}
                                className="pointer-events-none absolute h-60 w-60 rounded-full transition-colors duration-500 sm:h-72 sm:w-72"
                            />

                            {/* Subtle Botanical / Bean SVG Accents */}
                            <motion.svg
                                aria-hidden="true"
                                viewBox="0 0 64 64"
                                fill="none"
                                style={shouldReduceMotion ? undefined : { y: accentParallaxY }}
                                className="pointer-events-none absolute top-4 right-6 h-10 w-10 text-[#1B3B2B]/25"
                            >
                                <path
                                    d="M12 46C14 26 28 14 50 12C48 34 34 48 12 46Z"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                />
                                <path d="M14 44L44 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </motion.svg>

                            <motion.svg
                                aria-hidden="true"
                                viewBox="0 0 48 32"
                                fill="none"
                                style={shouldReduceMotion ? undefined : { y: ringParallaxY }}
                                className="pointer-events-none absolute bottom-6 left-6 h-6 w-9 -rotate-12 text-[#C47344]/35"
                            >
                                <ellipse cx="24" cy="16" rx="20" ry="12" stroke="currentColor" strokeWidth="2" />
                                <path d="M8 16C15 11 33 21 40 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </motion.svg>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={active.id}
                                    className="relative z-10 flex flex-col items-center"
                                    initial={
                                        shouldReduceMotion
                                            ? { opacity: 1 }
                                            : { opacity: 0, x: 84, y: -44, rotate: 16, scale: 0.9 }
                                    }
                                    animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                                    exit={
                                        shouldReduceMotion
                                            ? { opacity: 1 }
                                            : { opacity: 0, x: -72, y: 36, rotate: -14, scale: 0.9 }
                                    }
                                    transition={plateTransition}
                                >
                                    <img
                                        src={active.image}
                                        alt={active.name}
                                        className="h-64 w-64 object-contain sm:h-80 sm:w-80"
                                    />

                                    {/* Framer Motion Contact Shadow Underneath */}
                                    <motion.div
                                        aria-hidden="true"
                                        initial={
                                            shouldReduceMotion
                                                ? { opacity: 0.25, scaleX: 1 }
                                                : { opacity: 0.08, scaleX: 0.65 }
                                        }
                                        animate={{ opacity: 0.26, scaleX: 1 }}
                                        exit={
                                            shouldReduceMotion
                                                ? { opacity: 0.25, scaleX: 1 }
                                                : { opacity: 0.06, scaleX: 0.65 }
                                        }
                                        transition={plateTransition}
                                        className="-mt-3 h-5 w-44 rounded-full bg-[#2B1D16]/45 blur-md sm:w-56"
                                    />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>

                {/* Compact Explore Full Menu CTA */}
                <motion.div
                    initial={shouldReduceMotion ? undefined : { opacity: 0, y: 12 }}
                    whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#EAE3D9] bg-white px-6 py-4 sm:flex-row"
                >
                    <p className="text-sm text-[#2B1D16]/80">
                        Ingin lihat seluruh racikan kopi, teh, cokelat, dan pastry lainnya?
                    </p>
                    <Link
                        href="/menu"
                        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C47344] sm:text-sm"
                    >
                        Jelajahi Menu Lengkap
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}
