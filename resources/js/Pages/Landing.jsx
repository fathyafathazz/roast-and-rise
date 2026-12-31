import { ProfileMenu } from '../Components/ProfileMenu';
import { useEffect, useRef, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, Coffee, Menu as MenuIcon, Star, User, X } from 'lucide-react';
import { MenuShowcase } from '../Components/Landing/MenuShowcase';
import { FloatingBeansLayer } from '../Components/Landing/FloatingBeansLayer';
import { PromoBanner } from '../Components/Landing/PromoBanner';
import { StorySection } from '../Components/Landing/StorySection';
import { WaveDivider } from '../Components/Landing/WaveDivider';

export default function Landing({
    navbarDockOnScroll = true,
    brand,
    showcaseItems = [],
    promo = null,
    reviews = [],
}) {
    const { auth } = usePage().props;
    const shouldReduceMotion = useReducedMotion();
    const [isDocked, setIsDocked] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const heroRef = useRef(null);

    const { scrollYProgress: heroScrollProgress } = useScroll({
        target: heroRef,
        offset: ['start start', 'end start'],
    });
    const heroScale = useTransform(heroScrollProgress, [0, 1], [1, 1.35]);
    const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, -120]);
    const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.7], [1, 0]);
    const { scrollYProgress: pageProgress } = useScroll();

    useEffect(() => {
        if (shouldReduceMotion) return undefined;
        const root = document.documentElement;
        const previous = root.style.scrollBehavior;
        root.style.scrollBehavior = 'smooth';
        return () => {
            root.style.scrollBehavior = previous;
        };
    }, [shouldReduceMotion]);

    useEffect(() => {
        if (!navbarDockOnScroll) {
            setIsDocked(false);
            return;
        }

        const handleScroll = () => {
            setIsDocked(window.scrollY > 40);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [navbarDockOnScroll]);

    const revealProps = (delay = 0) =>
        shouldReduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 16 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 'some' },
                  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
              };

    const heroIn = (delay) =>
        shouldReduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 28 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
              };

    // Tombol "Pesan" melayang (HP): muncul setelah hero, sembunyi di section sajian
    const [showFloating, setShowFloating] = useState(false);
    useEffect(() => {
        const update = () => {
            const menu = document.getElementById('best-seller')?.getBoundingClientRect();
            const inMenu = menu && menu.top < window.innerHeight * 0.6 && menu.bottom > window.innerHeight * 0.6;
            setShowFloating(window.scrollY > window.innerHeight * 0.7 && !inMenu);
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, []);

    const accountHref = auth?.user
        ? auth.user.role === 'admin'
            ? '/admin'
            : auth.user.role === 'kasir'
              ? '/pos'
              : '/orders'
        : '/login';

    const accountLabel = auth?.user
        ? auth.user.role === 'admin'
            ? 'Panel Admin'
            : auth.user.role === 'kasir'
              ? 'POS Kasir'
              : 'Pesanan Saya'
        : 'Masuk / Akun';

    return (
        <>
            <Head title="Coffee · Bakery · Daily Ritual" />

            <div className="relative min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                {/* Single decorative pointer-events-none bean layer */}
                <FloatingBeansLayer />

                {/* Garis progres scroll */}
                <motion.div
                    aria-hidden="true"
                    style={{ scaleX: pageProgress }}
                    className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-[#C47344]"
                />

                {/* Centered Pill Navbar over Hero -> Smoothly Docks Full-Width on Scroll */}
                <header
                    className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
                        isDocked ? 'px-0 pt-0' : 'px-4 pt-4 sm:px-6'
                    }`}
                >
                    <div
                        className={`mx-auto flex items-center justify-between gap-2 border-[#EAE3D9]/90 md:gap-4 backdrop-blur-md transition-all duration-300 ${
                            isDocked
                                ? 'max-w-full rounded-none border-b bg-[#FAF7F2]/95 px-5 py-3.5 sm:px-10'
                                : 'max-w-4xl rounded-full border bg-[#FAF7F2]/88 px-4 py-2.5 shadow-sm sm:px-5'
                        }`}
                    >
                        <div className="order-3 flex items-center gap-4 md:order-1">
                            <button
                                type="button"
                                onClick={() => setMobileMenuOpen((v) => !v)}
                                aria-label="Buka navigasi"
                                aria-expanded={mobileMenuOpen}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-white text-[#2B1D16] md:hidden"
                            >
                                {mobileMenuOpen ? <X className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
                            </button>

                            <nav className="hidden items-center gap-6 text-xs font-medium text-[#2B1D16]/80 md:flex">
                                <a href="#best-seller" className="transition-colors hover:text-[#1B3B2B]">
                                    Sajian
                                </a>
                                <a href="#story" className="transition-colors hover:text-[#1B3B2B]">
                                    Cerita Kami
                                </a>
                                <a href="#ulasan" className="transition-colors hover:text-[#1B3B2B]">
                                    Ulasan
                                </a>
                            </nav>
                        </div>

                        <a href="#top" className="order-1 mr-auto flex items-center gap-2.5 md:order-2 md:mr-0">
                            <img
                                src="/images/assets/web_icon_bg.png"
                                alt="Logo ROAST & RISE"
                                className="h-8 w-8 rounded-full border border-[#EAE3D9] object-cover"
                            />
                            <span className="font-serif text-lg font-bold tracking-tight text-[#2B1D16] sm:text-xl">
                                ROAST <span className="text-[#C47344]">&amp;</span> RISE
                            </span>
                        </a>

                        <div className="order-2 flex items-center gap-2 md:order-3">
                            {auth?.user ? (
                                <ProfileMenu />
                            ) : (
                                <Link
                                    href="/login"
                                    className="hidden min-h-11 items-center px-3 text-xs font-semibold underline-offset-4 hover:underline md:inline-flex"
                                >
                                    Masuk
                                </Link>
                            )}

                            <Link
                                href="/menu"
                                className="hidden min-h-11 items-center rounded-full bg-[#1B3B2B] px-5 md:inline-flex text-xs font-semibold text-white transition-colors hover:bg-[#2B1D16]"
                            >
                                Menu
                            </Link>
                        </div>
                    </div>

                    {/* Mobile Menu Drawer */}
                    <AnimatePresence>
                        {mobileMenuOpen && (
                            <motion.div
                                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                                transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
                                className="mx-auto mt-2 max-w-4xl rounded-3xl border border-[#EAE3D9] bg-[#FAF7F2]/98 p-4 shadow-sm backdrop-blur-md md:hidden"
                            >
                                <nav className="flex flex-col gap-2 text-sm font-medium text-[#2B1D16]">
                                    <a
                                        href="#best-seller"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-2 hover:bg-[#EFE6D8]"
                                    >
                                        Sajian Pilihan
                                    </a>
                                    <a
                                        href="#story"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-2 hover:bg-[#EFE6D8]"
                                    >
                                        Cerita Kami
                                    </a>
                                    <a
                                        href="#ulasan"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-2 hover:bg-[#EFE6D8]"
                                    >
                                        Ulasan
                                    </a>
                                    <Link
                                        href="/menu"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="rounded-xl px-3 py-2 font-semibold text-[#1B3B2B] hover:bg-[#EFE6D8]"
                                    >
                                        Menu Lengkap
                                    </Link>
                                    <Link
                                        href={accountHref}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="mt-1 flex items-center gap-2 rounded-xl border border-[#EAE3D9] bg-white px-3 py-2.5 text-xs font-semibold text-[#2B1D16]"
                                    >
                                        <User className="h-4 w-4 text-[#C47344]" />
                                        {auth?.user ? accountLabel : 'Masuk'}
                                    </Link>
                                </nav>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </header>

                <AnimatePresence>
                    {showFloating && !mobileMenuOpen && (
                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
                            className="fixed right-4 bottom-5 z-40 md:hidden"
                        >
                            <Link
                                href="/menu"
                                className="inline-flex min-h-13 items-center gap-2 rounded-full bg-[#1B3B2B] px-6 text-sm font-semibold text-white shadow-xl ring-2 ring-[#FAF7F2]/60"
                            >
                                <Coffee className="h-4 w-4" aria-hidden="true" /> Pesan
                            </Link>
                        </motion.div>
                    )}
                </AnimatePresence>

                <main id="top" className="relative z-10">
                    {/* 1. HERO: teks di tengah + zoom saat scroll */}
                    <section
                        ref={heroRef}
                        className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#2B1D16] px-5 pt-24 pb-20 text-center text-[#FAF7F2]"
                    >
                        <motion.div
                            style={shouldReduceMotion ? undefined : { scale: heroScale }}
                            className="pointer-events-none absolute inset-0"
                            aria-hidden="true"
                        >
                            <picture>
                                <source media="(min-width: 640px)" srcSet="/images/assets/hero_desktop.webp" />
                                <img src="/images/assets/hero_mobile.webp" alt="" className="h-full w-full object-cover" />
                            </picture>
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(43,29,22,0.82)_0%,rgba(43,29,22,0.55)_45%,rgba(43,29,22,0.15)_100%)]" />
                        </motion.div>

                        <motion.div
                            style={shouldReduceMotion ? undefined : { y: heroTextY, opacity: heroTextOpacity }}
                            className="relative z-10 mx-auto flex max-w-3xl flex-col items-center"
                        >
                            <motion.p {...heroIn(0)} className="font-serif text-sm italic text-[#EFE6D8] sm:text-base">
                                {brand.tagline}
                            </motion.p>

                            <h1 className="mt-4 font-serif text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
                                <motion.span {...heroIn(0.1)} className="block">
                                    Ritual Pagi yang <span className="text-[#E09A6E] italic">Hangat</span>
                                </motion.span>
                                <motion.span {...heroIn(0.22)} className="block">
                                    &amp; Terkurasi.
                                </motion.span>
                            </h1>

                            <motion.p {...heroIn(0.34)} className="mt-6 max-w-xl text-base leading-relaxed text-[#EFE6D8] sm:text-lg">
                                Biji kopi Nusantara yang dipanggang dalam batch kecil, dipadukan dengan croissant dan
                                tiramisu segar yang disiapkan setiap pukul 06.30 WIB.
                            </motion.p>

                            <motion.div {...heroIn(0.46)} className="mt-8 flex flex-wrap justify-center gap-3">
                                <Link
                                    href="/menu"
                                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#A85D32] px-7 text-sm font-semibold text-white transition hover:scale-105 hover:bg-[#8F4D28]"
                                >
                                    Jelajahi Menu
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <a
                                    href="#best-seller"
                                    className="inline-flex min-h-12 items-center rounded-full border border-[#FAF7F2]/40 bg-[#FAF7F2]/10 px-7 text-sm font-semibold backdrop-blur-sm transition hover:bg-[#FAF7F2]/20"
                                >
                                    Lihat Sajian Pilihan
                                </a>
                            </motion.div>
                        </motion.div>

                        <motion.a
                            href="#best-seller"
                            aria-label="Scroll ke sajian pilihan"
                            animate={shouldReduceMotion ? undefined : { y: [0, 8, 0] }}
                            transition={{ duration: 1.6, repeat: Infinity }}
                            className="absolute bottom-5 left-1/2 z-10 -ml-[22px] inline-flex h-11 w-11 items-center justify-center"
                        >
                            <ChevronDown className="h-6 w-6" />
                        </motion.a>
                    </section>

                    {/* 2. SAJIAN PILIHAN: tertahan di layar sampai menu terakhir */}
                    <MenuShowcase items={showcaseItems} />

                    {/* Static Wave Divider into Story Band */}
                    <WaveDivider fill="#1B3B2B" bg="#FAF7F2" />

                    {/* 3. CERITA */}
                    <StorySection brand={brand} />

                    {/* Static Wave Divider back to Warm Cream */}
                    <WaveDivider fill="#FAF7F2" bg="#1B3B2B" />

                    {/* 4. BANNER PROMO */}
                    <PromoBanner
                        promo={
                            promo ?? {
                                code: 'RISE5000',
                                title: 'Rayakan Tahun Baru Bareng Kami',
                                discount_label: 'Potongan Rp5.000',
                                ends_label: 'Berlaku sampai 1 Januari',
                                terms: [
                                    'Minimal belanja Rp30.000',
                                    'Satu kali per pelanggan',
                                ],
                            }
                        }
                    />

                    {/* 5. CURATED REVIEWS */}
                    <section id="ulasan" className="bg-[#FAF7F2] py-20 sm:py-24">
                        <div className="mx-auto max-w-6xl px-5 sm:px-8">
                            <motion.div {...revealProps(0)} className="mb-12 text-center">
                                <p className="text-xs font-semibold tracking-[0.2em] text-[#C47344] uppercase">
                                    Suara Pelanggan
                                </p>
                                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2B1D16] sm:text-4xl">
                                    Apa Kata Tamu Kami
                                </h2>
                            </motion.div>

                            <div className="grid gap-6 md:grid-cols-3">
                                {reviews.map((review, idx) => (
                                    <motion.blockquote
                                        key={review.id}
                                        {...revealProps(idx * 0.08)}
                                        whileHover={shouldReduceMotion ? undefined : { y: -8 }}
                                        className="flex flex-col justify-between rounded-3xl border border-[#EAE3D9] bg-white p-6"
                                    >
                                        <div>
                                            <div className="flex items-center gap-1" aria-label={`Rating ${review.rating} dari 5`}>
                                                {Array.from({ length: review.rating }).map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        className="h-4 w-4 fill-[#C47344] text-[#C47344]"
                                                    />
                                                ))}
                                            </div>
                                            <p className="mt-4 text-sm leading-relaxed text-[#2B1D16]/85">
                                                &ldquo;{review.quote}&rdquo;
                                            </p>
                                        </div>

                                        <footer className="mt-6 border-t border-[#EAE3D9] pt-4">
                                            <p className="text-sm font-semibold text-[#2B1D16]">{review.author}</p>
                                            <p className="text-xs text-[#2B1D16]/60">{review.role}</p>
                                        </footer>
                                    </motion.blockquote>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                {/* 6. FOOTER */}
                <footer className="bg-[#1B3B2B] text-[#FAF7F2]">
                    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
                        <div className="flex flex-col items-start justify-between gap-8 border-b border-[#FAF7F2]/15 pb-10 md:flex-row md:items-center">
                            <div className="flex items-center gap-3">
                                <img
                                    src="/images/assets/logo_light.png"
                                    alt="Logo ROAST & RISE"
                                    className="h-9 w-9 rounded-full object-contain"
                                />
                                <div>
                                    <p className="font-serif text-2xl font-bold tracking-tight">
                                        ROAST <span className="text-[#C47344]">&amp;</span> RISE
                                    </p>
                                    <p className="mt-1 text-sm text-[#EFE6D8]/75">{brand.tagline}</p>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-6 text-sm text-[#EFE6D8]/85">
                                <a href="#best-seller" className="hover:text-white">
                                    Sajian Pilihan
                                </a>
                                <a href="#story" className="hover:text-white">
                                    Cerita Kami
                                </a>
                                <a href="#ulasan" className="hover:text-white">
                                    Ulasan
                                </a>
                                <Link href="/menu" className="hover:text-white">
                                    Menu
                                </Link>
                            </div>
                        </div>

                        <div className="mt-8 flex flex-col items-start justify-between gap-3 text-xs text-[#EFE6D8]/70 sm:flex-row sm:items-center">
                            <p>
                                {brand.location} · Buka {brand.hours}
                            </p>
                            <p>&copy; 2026 ROAST &amp; RISE. Disajikan hangat setiap hari.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
