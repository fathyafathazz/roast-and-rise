import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import confetti from 'canvas-confetti';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, Ticket } from 'lucide-react';

const COLORS = ['#C47344', '#D9A441', '#FFD98A', '#1B3B2B'];
const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 60 };

// Confetti kecil dari dua sisi tiket
function celebrate(el) {
    const box = el.getBoundingClientRect();
    const y = (box.top + box.height / 2) / window.innerHeight;
    [
        { angle: 60, x: box.left / window.innerWidth },
        { angle: 120, x: box.right / window.innerWidth },
    ].forEach(({ angle, x }) =>
        confetti({ ...base, particleCount: 35, angle, spread: 60, startVelocity: 32, scalar: 0.7, origin: { x, y } }),
    );
}

// Lubang sobekan dipotong dengan mask, jadi background asli (termasuk bayangan) tembus.
// Di HP garis sobeknya mendatar, di layar lebar tegak.
const hole = (at) => `radial-gradient(circle at ${at}, transparent 16px, #000 16.5px)`;
const TICKET_CSS = `
.ticket-main { -webkit-mask: ${hole('0 100%')} left / 51% 100% no-repeat, ${hole('100% 100%')} right / 51% 100% no-repeat; mask: ${hole('0 100%')} left / 51% 100% no-repeat, ${hole('100% 100%')} right / 51% 100% no-repeat; }
.ticket-stub { -webkit-mask: ${hole('0 0')} left / 51% 100% no-repeat, ${hole('100% 0')} right / 51% 100% no-repeat; mask: ${hole('0 0')} left / 51% 100% no-repeat, ${hole('100% 0')} right / 51% 100% no-repeat; }
@media (min-width: 768px) {
  .ticket-main { -webkit-mask: ${hole('100% 0')} top / 100% 51% no-repeat, ${hole('100% 100%')} bottom / 100% 51% no-repeat; mask: ${hole('100% 0')} top / 100% 51% no-repeat, ${hole('100% 100%')} bottom / 100% 51% no-repeat; }
  .ticket-stub { -webkit-mask: ${hole('0 0')} top / 100% 51% no-repeat, ${hole('0 100%')} bottom / 100% 51% no-repeat; mask: ${hole('0 0')} top / 100% 51% no-repeat, ${hole('0 100%')} bottom / 100% 51% no-repeat; }
}
`;

export function PromoBanner({ promo }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, amount: 0.5 });
    const reduce = useReducedMotion();
    const [copied, setCopied] = useState(false);
    const hasPromo = Boolean(promo);

    useEffect(() => {
        if (!inView || !hasPromo) return undefined;
        const timer = setTimeout(() => ref.current && celebrate(ref.current), 350);
        return () => clearTimeout(timer);
    }, [inView, hasPromo]);

    useEffect(() => {
        if (!copied) return undefined;
        const timer = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timer);
    }, [copied]);

    if (!promo) return null;

    const copy = async (event) => {
        const box = event.currentTarget.getBoundingClientRect();
        try {
            await navigator.clipboard.writeText(promo.code);
            setCopied(true);
            confetti({
                ...base,
                particleCount: 40,
                spread: 70,
                scalar: 0.7,
                origin: { x: (box.left + box.width / 2) / window.innerWidth, y: box.top / window.innerHeight },
            });
        } catch {
            setCopied(false);
        }
    };

    return (
        <section className="bg-[#FAF7F2] px-4 py-14 sm:px-8 sm:py-20">
            <motion.div
                ref={ref}
                initial={reduce ? false : { opacity: 0, y: 40, rotate: -2 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                whileHover={reduce ? undefined : { y: -4, rotate: -0.5 }}
                transition={{ type: 'spring', stiffness: 160, damping: 16 }}
                className="mx-auto max-w-5xl drop-shadow-[0_2px_3px_rgba(43,29,22,0.22)]"
            >
                <style>{TICKET_CSS}</style>
                <div className="flex flex-col md:flex-row">
                    {/* Sisi kiri: benefit + S&K */}
                    <div className="ticket-main flex flex-1 rounded-t-3xl bg-gradient-to-br from-[#FFE7A8] via-[#B9822E] to-[#FFD98A] px-[3px] pt-[3px] md:rounded-l-3xl md:rounded-tr-none md:py-[3px] md:pr-0">
                    <div className="relative flex-1 overflow-hidden rounded-t-[1.35rem] bg-[#8F3F22] p-7 text-[#FAF7F2] sm:p-10 md:rounded-l-[1.35rem] md:rounded-tr-none">
                        {!reduce && (
                            <motion.span
                                aria-hidden="true"
                                animate={{ x: ['-150%', '450%'] }}
                                transition={{ duration: 1.8, repeat: Infinity, repeatDelay: 3.5, ease: 'easeInOut' }}
                                className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFD98A]/25 to-transparent"
                            />
                        )}
                        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-[#FFD98A] uppercase">
                            <Ticket className="h-4 w-4" aria-hidden="true" /> Tiket Perayaan
                        </p>
                        <h2 className="mt-3 max-w-md font-serif text-2xl leading-tight font-semibold sm:text-3xl">{promo.title}</h2>
                        <p className="mt-3 font-serif text-5xl font-bold text-[#FFD98A] sm:text-6xl">{promo.discount_label}</p>
                        {promo.terms?.length > 0 && (
                            <div className="mt-5 border-t border-[#FAF7F2]/25 pt-4">
                                <p className="text-xs font-semibold">Syarat &amp; ketentuan</p>
                                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#FAF7F2]/85">
                                    {promo.terms.map((term) => (
                                        <li key={term}>{term}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {/* Stempel */}
                        <motion.div
                            aria-hidden="true"
                            initial={reduce ? false : { scale: 2.2, opacity: 0, rotate: -35 }}
                            whileInView={{ scale: 1, opacity: 0.9, rotate: -14 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.5, type: 'spring', stiffness: 260, damping: 15 }}
                            className="absolute top-5 right-5 hidden h-24 w-24 items-center justify-center rounded-full border-4 border-double border-[#FFD98A] text-center text-[10px] leading-tight font-bold tracking-widest text-[#FFD98A] uppercase sm:flex"
                        >
                            Promo
                            <br />
                            Spesial
                        </motion.div>
                    </div>

                    </div>

                    {/* Sisi kanan: sobekan tiket */}
                    <div className="ticket-stub flex rounded-b-3xl bg-gradient-to-br from-[#FFD98A] via-[#B9822E] to-[#FFE7A8] px-[3px] pb-[3px] md:w-80 md:rounded-r-3xl md:rounded-bl-none md:py-[3px] md:pl-0">
                    <div className="relative flex flex-1 flex-col items-center justify-center rounded-b-[1.35rem] border-t-2 border-dashed border-[#B9822E] bg-[#FFF6E3] px-7 py-9 text-center md:rounded-r-[1.35rem] md:rounded-bl-none md:border-t-0 md:border-l-2">
                        <p className="text-xs font-semibold tracking-[0.2em] text-[#8F3F22] uppercase">Kode voucher</p>
                        <button
                            type="button"
                            onClick={copy}
                            aria-label={`Salin kode ${promo.code}`}
                            className="mt-3 inline-flex min-h-12 w-full max-w-64 items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#B9822E] bg-white px-4 font-mono text-lg font-bold tracking-widest text-[#2B1D16] transition hover:bg-[#FFEFC7]"
                        >
                            <span className="break-all">{promo.code}</span>
                            {copied ? <Check className="h-5 w-5 shrink-0 text-[#1B3B2B]" /> : <Copy className="h-5 w-5 shrink-0" />}
                        </button>
                        <Link
                            href="/menu"
                            className="mt-3 inline-flex min-h-12 w-full max-w-64 items-center justify-center gap-2 rounded-full bg-[#1B3B2B] text-sm font-bold text-white transition hover:bg-[#2B1D16]"
                        >
                            Pakai Sekarang <ArrowRight className="h-4 w-4" />
                        </Link>
                        <p className="mt-3 text-xs text-[#2B1D16]/75" aria-live="polite">
                            {copied ? 'Kode tersalin!' : promo.ends_label}
                        </p>
                    </div>
                    </div>
                </div>
            </motion.div>
        </section>
    );
}
