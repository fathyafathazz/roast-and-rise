import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';

export default function ReviewsPanel({ reviews }) {
    return (

                        <div className="space-y-3">
                            {reviews.length === 0 ? (
                                <p className="rounded-2xl border border-[#EAE3D9] bg-white p-6 text-center text-sm text-[#2B1D16]/65">
                                    Belum ada ulasan pelanggan.
                                </p>
                            ) : (
                                reviews.map((rev) => (
                                    <div
                                        key={rev.id}
                                        className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold">
                                                {rev.author_name} · {rev.rating}/5
                                            </p>
                                            <p className="mt-1 text-xs text-[#2B1D16]/75">&ldquo;{rev.quote}&rdquo;</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => router.patch(`/admin/reviews/${rev.id}/toggle`)}
                                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                                                    rev.is_approved
                                                        ? 'bg-[#1B3B2B] text-white'
                                                        : 'border border-[#EAE3D9] bg-[#FAF7F2]'
                                                }`}
                                            >
                                                {rev.is_approved ? 'Tampil di Landing' : 'Setujui'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => window.confirm('Hapus ulasan ini?') && router.delete(`/admin/reviews/${rev.id}`)}
                                                className="rounded-full border border-[#EAE3D9] p-1.5 text-red-700"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
    );
}
