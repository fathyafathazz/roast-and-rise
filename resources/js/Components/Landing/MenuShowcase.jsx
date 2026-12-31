import { useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';

const rupiah = (v) =>
    typeof v === 'number'
        ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v)
        : v;

const EASE = [0.22, 1, 0.36, 1];

// Versi tanpa pin, untuk pengguna yang mematikan animasi di perangkatnya
function StaticList({ items }) {
    return (
        <section id="best-seller" className="bg-[#FAF7F2] px-5 py-20 sm:px-8">
            <h2 className="text-center font-serif text-3xl font-semibold">Sajian Pilihan Hari Ini</h2>
            <div className="mx-auto mt-10 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item) => (
                    <Link key={item.id} href="/menu" className="rounded-3xl border border-[#EAE3D9] bg-white p-5">
                        <img src={item.image} alt={item.name} loading="lazy" className="aspect-square w-full object-contain" />
                        <p className="mt-4 font-serif text-xl font-semibold">{item.name}</p>
                        <p className="mt-1 text-sm text-[#2B1D16]/70">{item.description}</p>
                        <p className="mt-3 font-bold tabular-nums">{rupiah(item.price)}</p>
                    </Link>
                ))}
            </div>
        </section>
    );
}

function PinnedShowcase({ items }) {
    const ref = useRef(null);
    const [index, setIndex] = useState(0);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
    const plateRotate = useTransform(scrollYProgress, [0, 1], [-20, 20]);

    useMotionValueEvent(scrollYProgress, 'change', (p) => {
        setIndex(Math.max(0, Math.min(items.length - 1, Math.floor(p * items.length))));
    });

    const goTo = (i) => {
        const el = ref.current;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const range = el.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + ((i + 0.5) / items.length) * range, behavior: 'smooth' });
    };

    const item = items[Math.min(index, items.length - 1)];
    const accent = item.accent || '#A85D32';
    const arrowClass =
        'inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2B1D16]/20 bg-white/60 transition hover:bg-white disabled:opacity-35';

    return (
        <section id="best-seller" ref={ref} className="relative" style={{ height: `${items.length * 100}vh` }}>
            <motion.div
                className="sticky top-0 flex h-screen flex-col overflow-hidden pt-20 supports-[height:100svh]:h-[100svh]"
                animate={{ backgroundColor: item.tint || '#EFE6D8' }}
                transition={{ duration: 0.6 }}
            >
                <p className="text-center text-xs font-semibold tracking-[0.2em] text-[#2B1D16]/70 uppercase">
                    Sajian Pilihan Hari Ini
                </p>

                <div className="mx-auto grid w-full max-w-6xl flex-1 content-center items-center gap-4 px-5 sm:px-8 md:grid-cols-2 md:gap-10">
                    {/* Piring */}
                    <div className="relative mx-auto aspect-square w-[min(68vw,36svh)] md:order-2 md:w-[min(42vw,62svh)]">
                        <motion.div
                            style={{ rotate: plateRotate }}
                            className="absolute inset-0 rounded-full border border-dashed border-[#2B1D16]/25"
                        />
                        <div className="absolute inset-[6%] rounded-full bg-white/70 shadow-[0_30px_60px_-20px_rgba(43,29,22,0.35)]" />
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.img
                                key={item.id}
                                src={item.image}
                                alt={item.name}
                                initial={{ opacity: 0, x: 140, rotate: 70, scale: 0.7 }}
                                animate={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
                                exit={{ opacity: 0, x: -140, rotate: -70, scale: 0.7 }}
                                transition={{ duration: 0.6, ease: EASE }}
                                className="absolute inset-[10%] h-[80%] w-[80%] object-contain drop-shadow-xl"
                            />
                        </AnimatePresence>
                    </div>

                    {/* Info */}
                    <div className="min-h-[13rem] text-center md:order-1 md:text-left" aria-live="polite">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, y: 28 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -28 }}
                                transition={{ duration: 0.3, ease: EASE }}
                            >
                                {(item.tag || item.subtitle) && (
                                    <p className="font-serif text-base italic" style={{ color: accent }}>
                                        {item.tag || item.subtitle}
                                    </p>
                                )}
                                <h2 className="mt-2 font-serif text-3xl leading-[1.05] font-semibold text-[#2B1D16] sm:text-5xl lg:text-6xl">
                                    {item.name}
                                </h2>
                                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#2B1D16]/80 sm:text-base md:mx-0">
                                    {item.description}
                                </p>
                                <div className="mt-5 flex items-center justify-center gap-5 md:justify-start">
                                    <p className="text-xl font-bold tabular-nums">{rupiah(item.price)}</p>
                                    <Link
                                        href="/menu"
                                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#1B3B2B] px-6 text-sm font-semibold text-white transition hover:bg-[#2B1D16]"
                                    >
                                        Pesan <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>

                {/* Kontrol */}
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 pb-5 sm:px-8">
                    <div className="hidden items-center gap-3 sm:flex">
                        <button type="button" className={arrowClass} disabled={index === 0} onClick={() => goTo(index - 1)} aria-label="Menu sebelumnya">
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                        <button type="button" className={arrowClass} disabled={index === items.length - 1} onClick={() => goTo(index + 1)} aria-label="Menu berikutnya">
                            <ArrowRight className="h-4 w-4" />
                        </button>
                        <span className="text-xs font-semibold tabular-nums">
                            0{index + 1} / 0{items.length}
                        </span>
                    </div>
                    <a href="#story" className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline">
                        Lewati <ChevronDown className="h-4 w-4" />
                    </a>
                    <div className="flex gap-2">
                        {items.map((it, i) => (
                            <button
                                key={it.id}
                                type="button"
                                onClick={() => goTo(i)}
                                aria-label={`Lihat ${it.name}`}
                                aria-current={i === index}
                                className={`h-11 w-11 overflow-hidden rounded-full border-2 bg-white p-1 transition ${
                                    i === index ? 'scale-110 border-[#1B3B2B]' : 'border-transparent opacity-70 hover:opacity-100'
                                }`}
                            >
                                <img src={it.image} alt="" className="h-full w-full rounded-full object-contain" />
                            </button>
                        ))}
                    </div>
                </div>
            </motion.div>
        </section>
    );
}

export function MenuShowcase({ items = [] }) {
    const reduce = useReducedMotion();
    const list = items.slice(0, 4);
    if (list.length === 0) return null;
    return reduce ? <StaticList items={list} /> : <PinnedShowcase items={list} />;
}
