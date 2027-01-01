import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Star, Trash2 } from 'lucide-react';
import { ConfirmDialog, ghostButton, iconButton, primaryButton } from '../ui';

const FILTERS = [
    ['all', 'Semua', () => true],
    ['waiting', 'Menunggu', (r) => !r.is_approved],
    ['shown', 'Ditampilkan', (r) => r.is_approved],
];

export default function ReviewsPanel({ reviews }) {
    const [filter, setFilter] = useState('all');
    const [removing, setRemoving] = useState(null);
    const visible = reviews.filter(FILTERS.find(([key]) => key === filter)[2]);
    const average = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : null;

    return (
        <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                    {FILTERS.map(([key, label, match]) => (
                        <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
                            className={`min-h-11 rounded-full px-4 text-sm font-medium ${filter === key ? 'bg-[#2B1D16] text-white' : 'bg-[#EFE6D8] hover:bg-[#EAE3D9]'}`}>
                            {label} <span className="tabular-nums opacity-70">{reviews.filter(match).length}</span>
                        </button>
                    ))}
                </div>
                {average && <p className="text-sm text-[#2B1D16]/65">Rata-rata {average} dari 5</p>}
            </div>
            <p className="mb-4 text-xs text-[#2B1D16]/60">Landing page menampilkan 3 ulasan terbaru yang disetujui.</p>

            {visible.length === 0 && (
                <p className="rounded-3xl border border-dashed border-[#EAE3D9] bg-white p-10 text-center text-sm text-[#2B1D16]/65">Tidak ada ulasan di sini.</p>
            )}

            <ul className="grid gap-4 lg:grid-cols-2">
                {visible.map((r) => (
                    <li key={r.id} className="flex flex-col rounded-3xl border border-[#EAE3D9] bg-white p-5">
                        <div className="flex gap-1" role="img" aria-label={`Rating ${r.rating} dari 5`}>
                            {[1, 2, 3, 4, 5].map((n) => (
                                <Star key={n} className={`h-4 w-4 ${n <= r.rating ? 'fill-[#C47344] text-[#C47344]' : 'text-[#EAE3D9]'}`} aria-hidden="true" />
                            ))}
                        </div>
                        <p className="mt-3 flex-1 font-serif text-lg leading-snug">&ldquo;{r.quote}&rdquo;</p>
                        <p className="mt-3 text-sm font-semibold">{r.author_name}</p>
                        {r.order && <p className="text-xs text-[#2B1D16]/60">{r.order.order_number}</p>}
                        <div className="mt-4 flex items-center justify-between border-t border-[#EAE3D9] pt-3">
                            <button type="button" className={r.is_approved ? ghostButton : primaryButton}
                                onClick={() => router.patch(`/admin/reviews/${r.id}/toggle`, {}, { preserveScroll: true, preserveState: true })}>
                                {r.is_approved ? 'Sembunyikan' : 'Tampilkan'}
                            </button>
                            <button type="button" className={`${iconButton} text-red-700`} onClick={() => setRemoving(r)} aria-label={`Hapus ulasan ${r.author_name}`}>
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            {removing && (
                <ConfirmDialog title="Hapus ulasan?" message={`Ulasan dari ${removing.author_name} akan dihapus permanen.`} onCancel={() => setRemoving(null)}
                    onConfirm={() => router.delete(`/admin/reviews/${removing.id}`, { preserveScroll: true, onFinish: () => setRemoving(null) })} />
            )}
        </>
    );
}
