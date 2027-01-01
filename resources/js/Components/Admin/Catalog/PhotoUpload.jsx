import { useEffect, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { ghostButton } from '../ui';

const MAX_BYTES = 2 * 1024 * 1024;

export default function PhotoUpload({ currentImage, file, onSelect, onRemove, disabled, error }) {
    const [preview, setPreview] = useState(null);
    const [problem, setProblem] = useState(null);
    const [dragging, setDragging] = useState(false);

    useEffect(() => {
        if (!file) {
            setPreview(null);
            return undefined;
        }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const pick = (picked) => {
        if (!picked || disabled) return;
        if (!picked.type.startsWith('image/')) return setProblem('File harus berupa gambar.');
        if (picked.size > MAX_BYTES) return setProblem('Ukuran foto maksimal 2 MB.');
        setProblem(null);
        onSelect(picked);
    };

    const shown = preview ?? currentImage;

    return (
        <div>
            <p className="text-sm font-semibold">Foto produk</p>
            <label
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    pick(e.dataTransfer.files[0]);
                }}
                className={`mt-1.5 flex aspect-[4/3] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed focus-within:border-[#1B3B2B] ${
                    dragging ? 'border-[#1B3B2B] bg-[#E3EADB]' : 'border-[#EAE3D9] bg-[#FAF7F2]'
                } ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:border-[#C47344]'}`}
            >
                {shown ? (
                    <img src={shown} alt="Pratinjau foto produk" className="h-full w-full object-contain" />
                ) : (
                    <>
                        <ImagePlus className="h-8 w-8 text-[#A85D32]" aria-hidden="true" />
                        <span className="mt-2 text-sm font-semibold">{disabled ? 'Upload dimatikan' : 'Klik atau seret foto ke sini'}</span>
                        <span className="mt-0.5 text-xs text-[#2B1D16]/60">JPG, PNG, atau WebP · maksimal 2 MB</span>
                    </>
                )}
                <input type="file" accept="image/png,image/jpeg,image/webp" disabled={disabled} className="sr-only"
                    onChange={(e) => {
                        pick(e.target.files[0]);
                        e.target.value = '';
                    }} />
            </label>
            {disabled && <p className="mt-2 text-xs text-[#8F3F22]">Upload foto dimatikan selama mode demo aktif.</p>}
            {shown && !disabled && (
                <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-xs text-[#2B1D16]/60">Klik foto untuk menggantinya.</p>
                    <button type="button" onClick={onRemove} className={ghostButton}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus foto
                    </button>
                </div>
            )}
            {(problem || error) && <p role="alert" className="mt-1 text-xs font-medium text-red-700">{problem || error}</p>}
        </div>
    );
}
