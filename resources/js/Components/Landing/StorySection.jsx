import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Clock, Coffee, Croissant, MapPin, Sprout } from 'lucide-react';

const STEPS = [
    {
        icon: Sprout,
        tab: 'Biji',
        stat: 100,
        unit: '%',
        title: 'Arabika Nusantara',
        text: 'Biji pilihan petani lokal dari Gayo, Toraja, dan Flores, dipanggang dalam jumlah terbatas setiap minggu.',
    },
    {
        icon: Croissant,
        tab: 'Adonan',
        stat: 48,
        unit: ' jam',
        title: 'Fermentasi dingin',
        text: 'Adonan laminasi mentega didiamkan 48 jam sebelum dipanggang, supaya lapisannya renyah.',
    },
    {
        icon: Coffee,
        tab: 'Seduh',
        stat: 6.3,
        unit: ' WIB',
        title: 'Siap sejak pagi',
        text: 'Croissant dan tiramisu disiapkan pukul 06.30, lalu seduhan dikalibrasi ulang sebelum pintu dibuka.',
    },
];

function CountUp({ value }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const reduce = useReducedMotion();
    const isTime = !Number.isInteger(value);
    const format = (n) => (isTime ? n.toFixed(2).padStart(5, '0') : String(Math.round(n)));

    useEffect(() => {
        if (!inView || !ref.current) return undefined;
        if (reduce) {
            ref.current.textContent = format(value);
            return undefined;
        }
        const controls = animate(0, value, {
            duration: 1.1,
            ease: 'easeOut',
            onUpdate: (n) => {
                if (ref.current) ref.current.textContent = format(n);
            },
        });
        return () => controls.stop();
    }, [inView, value, reduce]);

    return <span ref={ref}>{format(value)}</span>;
}

// Status buka/tutup dihitung dari teks jam, contoh "07:00 — 21:00 WIB"
function useOpenStatus(hours) {
    const [open, setOpen] = useState(null);
    useEffect(() => {
        const found = [...String(hours).matchAll(/(\d{1,2})[:.](\d{2})/g)].map((m) => m[1] * 60 + Number(m[2]));
        if (found.length < 2) return undefined;
        const check = () => {
            const d = new Date();
            const wib = (d.getUTCHours() * 60 + d.getUTCMinutes() + 420) % 1440;
            setOpen(wib >= found[0] && wib < found[1]);
        };
        check();
        const timer = setInterval(check, 60000);
        return () => clearInterval(timer);
    }, [hours]);
    return open;
}

export function StorySection({ brand }) {
    const [active, setActive] = useState(0);
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const slide = useTransform(scrollYProgress, [0, 1], ['5%', '-40%']);
    const open = useOpenStatus(brand.hours);
    const step = STEPS[active];
    const Icon = step.icon;

    return (
        <section id="story" ref={ref} className="overflow-hidden bg-[#1B3B2B] py-16 text-[#FAF7F2] sm:py-24">
            <motion.p
                aria-hidden="true"
                style={reduce ? undefined : { x: slide }}
                className="font-serif text-6xl whitespace-nowrap text-[#FAF7F2]/10 italic sm:text-8xl"
            >
                Sangrai pelan · Panggang pagi · Seduh tenang · Sangrai pelan
            </motion.p>

            <div className="mx-auto mt-10 max-w-6xl px-5 sm:px-8">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#EFE6D8]/75 uppercase">Cerita ROAST &amp; RISE</p>
                <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight font-semibold sm:text-5xl">
                    Mengapa Pagi di Sini Terasa Lebih Pelan
                </h2>

                <div className="mt-10 grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <div className="grid grid-cols-3 gap-2">
                            {STEPS.map((s, i) => (
                                <button
                                    key={s.tab}
                                    type="button"
                                    onClick={() => setActive(i)}
                                    aria-pressed={i === active}
                                    className={`relative min-h-12 rounded-full border border-[#FAF7F2]/25 text-sm font-semibold ${
                                        i === active ? 'text-[#2B1D16]' : 'text-[#FAF7F2] hover:bg-[#FAF7F2]/10'
                                    }`}
                                >
                                    {i === active && (
                                        <motion.span layoutId="story-pill" className="absolute inset-0 rounded-full bg-[#EFE6D8]" />
                                    )}
                                    <span className="relative">
                                        {i + 1}. {s.tab}
                                    </span>
                                </button>
                            ))}
                        </div>

                        <div className="mt-4 min-h-[19rem] rounded-3xl border border-[#FAF7F2]/15 bg-[#FAF7F2]/5 p-6 sm:p-10">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={step.tab}
                                    initial={{ opacity: 0, x: reduce ? 0 : 32 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: reduce ? 0 : -32 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <Icon className="h-10 w-10 text-[#E09A6E]" aria-hidden="true" />
                                    <p className="mt-5 font-serif text-5xl font-semibold tabular-nums sm:text-7xl">
                                        <CountUp value={step.stat} />
                                        <span className="text-2xl sm:text-3xl">{step.unit}</span>
                                    </p>
                                    <h3 className="mt-3 font-serif text-2xl">{step.title}</h3>
                                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#EFE6D8]/85 sm:text-base">{step.text}</p>
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>

                    <motion.div
                        whileHover={reduce ? undefined : { y: -6, rotate: -1 }}
                        className="flex flex-col justify-center rounded-3xl bg-[#A85D32] p-8 lg:col-span-4"
                    >
                        <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase">
                            <Clock className="h-4 w-4" /> Buka Setiap Hari
                        </p>
                        <p className="mt-3 font-serif text-3xl font-semibold tabular-nums">{brand.hours}</p>
                        {open !== null && (
                            <p className="mt-4 inline-flex items-center gap-2 self-start rounded-full bg-[#2B1D16]/30 px-3 py-1.5 text-xs font-semibold">
                                <span className={`h-2 w-2 rounded-full ${open ? 'animate-pulse bg-green-300' : 'bg-[#EFE6D8]'}`} />
                                {open ? 'Sedang buka' : 'Sedang tutup'}
                            </p>
                        )}
                        <p className="mt-6 flex items-start gap-2 border-t border-white/25 pt-5 text-sm">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {brand.location}
                        </p>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
