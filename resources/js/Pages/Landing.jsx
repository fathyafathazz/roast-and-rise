import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Clock, Coffee, Croissant, MapPin, Sparkles, Star } from 'lucide-react';
import { ArticlePreviewModal } from '../Components/Landing/ArticlePreviewModal';
import { BestSellerShowcase } from '../Components/Landing/BestSellerShowcase';
import { FloatingBeansLayer } from '../Components/Landing/FloatingBeansLayer';
import { WaveDivider } from '../Components/Landing/WaveDivider';

function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function Landing({ brand, bakeryHighlights, bestSellers, articles, reviews }) {
    const { auth } = usePage().props;
    const shouldReduceMotion = useReducedMotion();
    const [selectedArticle, setSelectedArticle] = useState(null);

    const revealProps = (delay = 0) =>
        shouldReduceMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 16 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, amount: 0.2 },
                  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
              };

    return (
        <>
            <Head title="Coffee · Bakery · Daily Ritual" />

            <div className="relative min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
                {/* Single decorative pointer-events-none bean layer */}
                <FloatingBeansLayer />

                {/* Top Editorial Navigation */}
                <header className="sticky top-0 z-40 border-b border-[#EAE3D9]/90 bg-[#FAF7F2]/92 backdrop-blur-md">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
                        <a href="#top" className="group flex items-baseline gap-2.5">
                            <span className="font-serif text-xl font-bold tracking-tight text-[#2B1D16] sm:text-2xl">
                                ROAST <span className="text-[#C47344]">&amp;</span> RISE
                            </span>
                        </a>

                        <nav className="hidden items-center gap-7 text-sm font-medium text-[#2B1D16]/80 md:flex">
                            <a href="#bakery" className="transition-colors hover:text-[#1B3B2B]">
                                Bakery
                            </a>
                            <a href="#story" className="transition-colors hover:text-[#1B3B2B]">
                                Cerita Kami
                            </a>
                            <a href="#best-seller" className="transition-colors hover:text-[#1B3B2B]">
                                Best Seller
                            </a>
                            <a href="#jurnal" className="transition-colors hover:text-[#1B3B2B]">
                                Jurnal
                            </a>
                            <a href="#ulasan" className="transition-colors hover:text-[#1B3B2B]">
                                Ulasan
                            </a>
                        </nav>

                        <div className="flex items-center gap-2.5">
                            {auth?.user ? (
                                <Link
                                    href={
                                        auth.user.role === 'admin'
                                            ? '/admin'
                                            : auth.user.role === 'kasir'
                                              ? '/pos'
                                              : '/orders'
                                    }
                                    className="rounded-full border border-[#EAE3D9] bg-white px-4 py-2 text-xs font-semibold text-[#2B1D16] hover:bg-[#EFE6D8]"
                                >
                                    {auth.user.role === 'admin'
                                        ? 'Admin'
                                        : auth.user.role === 'kasir'
                                          ? 'POS'
                                          : 'Pesanan'}
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    className="rounded-full border border-[#EAE3D9] bg-white px-4 py-2 text-xs font-semibold text-[#2B1D16] hover:bg-[#EFE6D8]"
                                >
                                    Masuk
                                </Link>
                            )}

                            <Link
                                href="/menu"
                                className="inline-flex items-center gap-2 rounded-full bg-[#1B3B2B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2B1D16] sm:px-5 sm:py-2.5 sm:text-sm"
                            >
                                Lihat Katalog
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                </header>

                <main id="top" className="relative z-10">
                    {/* 1. HERO SECTION */}
                    <section className="mx-auto max-w-6xl px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20">
                        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
                            <motion.div
                                className="lg:col-span-6"
                                initial={shouldReduceMotion ? undefined : { opacity: 0, y: 14 }}
                                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <p className="font-serif text-base italic text-[#C47344] sm:text-lg">
                                    {brand.tagline}
                                </p>

                                <h1 className="mt-3 font-serif text-4xl leading-[1.08] font-semibold tracking-tight text-[#2B1D16] sm:text-5xl lg:text-6xl">
                                    Ritual Pagi yang{' '}
                                    <span className="text-[#C47344] italic">Hangat</span> &amp; Terkurasi.
                                </h1>

                                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#2B1D16]/75 sm:text-lg">
                                    Biji kopi Nusantara yang dipanggang dalam batch kecil, dipadukan dengan
                                    croissant dan brioche hangat yang keluar dari oven setiap pukul 06.30 WIB.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                    <Link
                                        href="/menu"
                                        className="inline-flex items-center gap-2.5 rounded-full bg-[#1B3B2B] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2B1D16]"
                                    >
                                        Jelajahi Katalog
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                    <a
                                        href="#story"
                                        className="inline-flex items-center gap-2 rounded-full border border-[#EAE3D9] bg-white px-6 py-3.5 text-sm font-semibold text-[#2B1D16] transition-colors hover:border-[#2B1D16]/30 hover:bg-[#EFE6D8]/50"
                                    >
                                        Cerita Roastery
                                    </a>
                                </div>

                                {/* 3 Value Highlights (inspired by 02-hero-bakery-card) */}
                                <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#EAE3D9] pt-6 sm:grid-cols-3">
                                    <div className="flex items-start gap-3">
                                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B3B2B]/10 text-[#1B3B2B]">
                                            <Coffee className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-[#2B1D16]">Biji Terkurasi</p>
                                            <p className="mt-0.5 text-xs text-[#2B1D16]/65">
                                                Single-origin Gayo, Toraja &amp; Flores.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C47344]/15 text-[#C47344]">
                                            <Croissant className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-[#2B1D16]">Panggang Pagi</p>
                                            <p className="mt-0.5 text-xs text-[#2B1D16]/65">
                                                Pastry mentega segar tiap subuh.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1B3B2B]/10 text-[#1B3B2B]">
                                            <Sparkles className="h-4 w-4" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-[#2B1D16]">Seduh Presisi</p>
                                            <p className="mt-0.5 text-xs text-[#2B1D16]/65">
                                                Dikalibrasi ulang setiap pagi.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Hero Arched Visual Frame */}
                            <motion.div
                                className="lg:col-span-6"
                                initial={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.97 }}
                                animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <div className="relative mx-auto max-w-md lg:max-w-lg">
                                    <div className="overflow-hidden rounded-t-[220px] rounded-b-3xl border border-[#EAE3D9] bg-[#1B3B2B] p-3">
                                        <img
                                            src="/images/products/hero-latte.svg"
                                            alt="Secangkir latte hangat ROAST & RISE"
                                            className="h-auto w-full rounded-t-[208px] rounded-b-2xl object-cover"
                                        />
                                    </div>

                                    {/* Subtle Editorial Info Tag */}
                                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#EAE3D9] bg-white px-5 py-3.5">
                                        <div>
                                            <p className="text-xs font-medium text-[#C47344]">Buka Setiap Hari</p>
                                            <p className="mt-0.5 text-sm font-semibold text-[#2B1D16] tabular-nums">
                                                {brand.hours}
                                            </p>
                                        </div>
                                        <span className="h-8 w-px bg-[#EAE3D9]" aria-hidden="true" />
                                        <p className="max-w-[200px] text-right text-xs leading-snug text-[#2B1D16]/70">
                                            {brand.roastNote}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </section>

                    {/* 2. BAKERY HIGHLIGHTS (inspired by 02-hero-bakery-card) */}
                    <section id="bakery" className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
                        <div className="mb-10 flex items-center gap-4">
                            <span className="h-px flex-1 bg-[#EAE3D9]" />
                            <div className="text-center">
                                <h2 className="font-serif text-2xl font-semibold text-[#2B1D16] sm:text-3xl">
                                    Dari Oven Pagi Ini
                                </h2>
                                <p className="mt-1 text-xs font-medium tracking-[0.2em] text-[#2B1D16]/60 uppercase">
                                    Artisan Bakery Selection
                                </p>
                            </div>
                            <span className="h-px flex-1 bg-[#EAE3D9]" />
                        </div>

                        <div className="grid gap-6 md:grid-cols-3">
                            {bakeryHighlights.map((item, idx) => (
                                <motion.article
                                    key={item.id}
                                    {...revealProps(idx * 0.08)}
                                    className="group flex flex-col justify-between rounded-3xl border border-[#EAE3D9] p-6 transition-transform duration-300 hover:-translate-y-1"
                                    style={{ backgroundColor: item.tint }}
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-serif text-2xl font-semibold text-[#2B1D16]">
                                                    {item.name}
                                                </h3>
                                                <p
                                                    className="mt-0.5 font-serif text-sm italic"
                                                    style={{ color: item.accent }}
                                                >
                                                    {item.subtitle}
                                                </p>
                                            </div>
                                            <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#2B1D16]">
                                                {item.tag}
                                            </span>
                                        </div>

                                        <div className="my-5 flex items-center justify-center">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-44 w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-end justify-between gap-4 border-t border-[#2B1D16]/10 pt-4">
                                        <div>
                                            <p className="text-xs leading-relaxed text-[#2B1D16]/75">
                                                {item.description}
                                            </p>
                                            <p className="mt-2 font-sans text-base font-bold text-[#2B1D16] tabular-nums">
                                                {formatRupiah(item.price)}
                                            </p>
                                        </div>
                                        <a
                                            href="#best-seller"
                                            aria-label={`Lihat detail ${item.name}`}
                                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200 group-hover:translate-x-0.5"
                                            style={{ backgroundColor: item.accent }}
                                        >
                                            <ArrowRight className="h-4 w-4" />
                                        </a>
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    </section>

                    {/* Static Wave Divider into Story Band */}
                    <WaveDivider fill="#1B3B2B" bg="#FAF7F2" />

                    {/* 3. STORY / CERITA ROAST & RISE (inspired by 01-landing-editorial split band) */}
                    <section id="story" className="bg-[#1B3B2B] text-[#FAF7F2]">
                        <div className="mx-auto grid max-w-6xl lg:grid-cols-12">
                            {/* Left Story Column */}
                            <motion.div
                                {...revealProps(0)}
                                className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:col-span-7 lg:py-20"
                            >
                                <p className="text-xs font-semibold tracking-[0.2em] text-[#EFE6D8]/75 uppercase">
                                    Cerita ROAST &amp; RISE
                                </p>
                                <h2 className="mt-3 font-serif text-3xl leading-tight font-semibold sm:text-4xl">
                                    Mengapa Pagi di Sini Terasa Lebih Pelan
                                </h2>
                                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#EFE6D8]/85 sm:text-base">
                                    Kami percaya kopi dan roti bukan sekadar pengisi jeda yang terburu-buru.
                                    Setiap minggu kami memanggang biji pilihan petani lokal dalam jumlah terbatas,
                                    lalu memadukannya dengan adonan laminasi mentega yang difermentasi 48 jam.
                                </p>

                                <div className="mt-8 grid max-w-lg grid-cols-2 gap-6 border-t border-[#FAF7F2]/15 pt-6">
                                    <div>
                                        <p className="font-serif text-2xl font-semibold text-[#EFE6D8] tabular-nums">
                                            48 Jam
                                        </p>
                                        <p className="mt-1 text-xs text-[#EFE6D8]/75">
                                            Fermentasi dingin adonan croissant sebelum dipanggang.
                                        </p>
                                    </div>
                                    <div>
                                        <p className="font-serif text-2xl font-semibold text-[#EFE6D8] tabular-nums">
                                            100%
                                        </p>
                                        <p className="mt-1 text-xs text-[#EFE6D8]/75">
                                            Arabika Nusantara hasil panen musiman terkurasi.
                                        </p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Right Caramel Visit Card */}
                            <motion.div
                                {...revealProps(0.1)}
                                className="flex flex-col justify-center bg-[#C47344] px-6 py-14 text-[#FAF7F2] sm:px-10 lg:col-span-5 lg:py-20"
                            >
                                <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase">
                                    <Clock className="h-4 w-4" />
                                    Buka Setiap Hari
                                </div>
                                <p className="mt-3 font-serif text-3xl font-semibold tabular-nums sm:text-4xl">
                                    {brand.hours}
                                </p>
                                <p className="mt-3 text-sm leading-relaxed text-[#FAF7F2]/90">
                                    Datang lebih pagi untuk menikmati croissant hangat pertama, atau mampir sore
                                    hari untuk seduhan manual yang tenang.
                                </p>

                                <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#2B1D16]/15 p-4 text-sm">
                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                                    <span>{brand.location}</span>
                                </div>
                            </motion.div>
                        </div>
                    </section>

                    {/* Static Wave Divider back to Warm Cream */}
                    <WaveDivider fill="#FAF7F2" bg="#1B3B2B" />

                    {/* 4. BEST SELLER INTERACTIVE SHOWCASE */}
                    <BestSellerShowcase items={bestSellers} />

                    {/* Static Wave Divider into Soft Oat Journal Section */}
                    <WaveDivider fill="#EFE6D8" bg="#FAF7F2" />

                    {/* 5. PREVIEW ARTIKEL / CMS RINGAN */}
                    <section id="jurnal" className="bg-[#EFE6D8] py-20 sm:py-24">
                        <div className="mx-auto max-w-6xl px-5 sm:px-8">
                            <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <p className="text-xs font-semibold tracking-[0.2em] text-[#C47344] uppercase">
                                        Jurnal &amp; Catatan Seduh
                                    </p>
                                    <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2B1D16] sm:text-4xl">
                                        Cerita dari Meja Roastery
                                    </h2>
                                </div>
                                <p className="max-w-sm text-sm text-[#2B1D16]/75">
                                    Catatan ringan seputar biji kopi musiman, teknik laminasi pastry, dan ritual seduh di rumah.
                                </p>
                            </div>

                            <div className="grid gap-6 md:grid-cols-3">
                                {articles.map((article, idx) => (
                                    <motion.article
                                        key={article.slug}
                                        {...revealProps(idx * 0.08)}
                                        className="group flex flex-col overflow-hidden rounded-3xl border border-[#EAE3D9] bg-white"
                                    >
                                        <div className="overflow-hidden border-b border-[#EAE3D9] bg-[#FAF7F2]">
                                            <img
                                                src={article.image}
                                                alt={article.title}
                                                className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                            />
                                        </div>

                                        <div className="flex flex-1 flex-col justify-between p-6">
                                            <div>
                                                <div className="flex items-center gap-2 text-xs font-medium text-[#C47344]">
                                                    <span className="uppercase tracking-wider">{article.category}</span>
                                                    <span className="text-[#2B1D16]/30">·</span>
                                                    <span className="text-[#2B1D16]/60 tabular-nums">
                                                        {article.read_time}
                                                    </span>
                                                </div>

                                                <h3 className="mt-2.5 font-serif text-xl leading-snug font-semibold text-[#2B1D16]">
                                                    {article.title}
                                                </h3>

                                                <p className="mt-2 text-sm leading-relaxed text-[#2B1D16]/75">
                                                    {article.excerpt}
                                                </p>
                                            </div>

                                            <div className="mt-5 flex items-center justify-between border-t border-[#EAE3D9] pt-4">
                                                <span className="text-xs text-[#2B1D16]/60 tabular-nums">
                                                    {article.published_at}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedArticle(article)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B2B] transition-colors hover:text-[#C47344]"
                                                >
                                                    Baca Catatan
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Static Wave Divider back to Warm Cream */}
                    <WaveDivider fill="#FAF7F2" bg="#EFE6D8" />

                    {/* 6. CURATED REVIEWS */}
                    <section id="ulasan" className="bg-[#FAF7F2] py-20 sm:py-24">
                        <div className="mx-auto max-w-6xl px-5 sm:px-8">
                            <div className="mb-12 text-center">
                                <p className="text-xs font-semibold tracking-[0.2em] text-[#C47344] uppercase">
                                    Suara Pelanggan
                                </p>
                                <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2B1D16] sm:text-4xl">
                                    Apa Kata Tamu Kami
                                </h2>
                            </div>

                            <div className="grid gap-6 md:grid-cols-3">
                                {reviews.map((review, idx) => (
                                    <motion.blockquote
                                        key={review.id}
                                        {...revealProps(idx * 0.08)}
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

                {/* 7. FOOTER */}
                <footer className="bg-[#1B3B2B] text-[#FAF7F2]">
                    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
                        <div className="flex flex-col items-start justify-between gap-8 border-b border-[#FAF7F2]/15 pb-10 md:flex-row md:items-center">
                            <div>
                                <p className="font-serif text-2xl font-bold tracking-tight">
                                    ROAST <span className="text-[#C47344]">&amp;</span> RISE
                                </p>
                                <p className="mt-1 text-sm text-[#EFE6D8]/75">{brand.tagline}</p>
                            </div>

                            <div className="flex flex-wrap gap-6 text-sm text-[#EFE6D8]/85">
                                <a href="#bakery" className="hover:text-white">
                                    Bakery
                                </a>
                                <a href="#story" className="hover:text-white">
                                    Cerita Kami
                                </a>
                                <a href="#best-seller" className="hover:text-white">
                                    Best Seller
                                </a>
                                <a href="#jurnal" className="hover:text-white">
                                    Jurnal
                                </a>
                                <a href="#ulasan" className="hover:text-white">
                                    Ulasan
                                </a>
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

            <ArticlePreviewModal
                article={selectedArticle}
                onClose={() => setSelectedArticle(null)}
            />
        </>
    );
}
