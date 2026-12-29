import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export function ArticlePreviewModal({ article, onClose }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <AnimatePresence>
            {article && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D16]/60 p-4 backdrop-blur-[2px]"
                    onClick={onClose}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="article-modal-title"
                >
                    <motion.div
                        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.98 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.25 }}
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#EAE3D9] bg-[#FAF7F2] p-6 sm:p-8"
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Tutup pratinjau artikel"
                            className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE3D9] bg-white text-[#2B1D16] transition-colors hover:bg-[#EFE6D8]"
                        >
                            <X className="h-4 w-4" />
                        </button>

                        <div className="overflow-hidden rounded-2xl border border-[#EAE3D9] bg-[#EFE6D8]">
                            <img
                                src={article.image}
                                alt={article.title}
                                className="h-52 w-full object-cover sm:h-64"
                            />
                        </div>

                        <div className="mt-5 flex items-center gap-3 text-xs font-medium text-[#C47344]">
                            <span className="uppercase tracking-wider">{article.category}</span>
                            <span className="text-[#2B1D16]/40">·</span>
                            <span className="text-[#2B1D16]/70 tabular-nums">{article.published_at}</span>
                            <span className="text-[#2B1D16]/40">·</span>
                            <span className="text-[#2B1D16]/70 tabular-nums">{article.read_time}</span>
                        </div>

                        <h3
                            id="article-modal-title"
                            className="mt-2 font-serif text-2xl leading-snug font-semibold text-[#2B1D16] sm:text-3xl"
                        >
                            {article.title}
                        </h3>

                        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#2B1D16]/80 sm:text-base">
                            {article.excerpt && <p className="font-medium">{article.excerpt}</p>}
                            <p>
                                {article.body ||
                                    'Di ruang panggang ROAST & RISE, setiap batch dicatat profil suhu, waktu development, dan karakter rasa setelah 48 jam resting. Hasilnya disajikan di bar kami bersama pastry yang baru keluar dari oven setiap pagi pukul 06.30 WIB.'}
                            </p>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
