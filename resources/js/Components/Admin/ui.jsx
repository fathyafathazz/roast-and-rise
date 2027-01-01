import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export const rupiah = (amount) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);

export const inputClass =
    'mt-1.5 min-h-11 w-full rounded-xl border border-[#EAE3D9] bg-[#FAF7F2] px-3.5 text-base focus:border-[#1B3B2B] focus:outline-2 focus:outline-[#1B3B2B]/20';
export const primaryButton =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1B3B2B] px-5 text-sm font-semibold text-white hover:bg-[#2B1D16] disabled:opacity-50';
export const ghostButton =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#EAE3D9] bg-white px-4 text-sm font-semibold hover:bg-[#EFE6D8]';
export const iconButton =
    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-[#EFE6D8] disabled:opacity-35';

export function Field({ label, error, hint, children }) {
    return (
        <label className="block text-sm font-semibold">
            {label}
            {children}
            {hint && <span className="mt-1 block text-xs font-normal text-[#2B1D16]/60">{hint}</span>}
            {error && <span role="alert" className="mt-1 block text-xs font-medium text-red-700">{error}</span>}
        </label>
    );
}

// Pengganti <select> bawaan browser supaya tampilannya ikut tema.
export function Select({ label, value, options, onChange, error }) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const selected = options.find((o) => o.value === value);

    const show = () => {
        setActive(Math.max(options.findIndex((o) => o.value === value), 0));
        setOpen(true);
    };
    const choose = (option) => {
        onChange(option.value);
        setOpen(false);
    };

    useEffect(() => {
        if (open) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: 'nearest' });
    }, [open, active, id]);

    const onKeyDown = (e) => {
        const moves = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: options.length - 1 };

        if (e.key in moves) {
            e.preventDefault();
            if (!open) return show();
            setActive(Math.min(Math.max(moves[e.key], 0), options.length - 1));
        } else if (open && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            choose(options[active]);
        } else if (open && e.key === 'Escape') {
            // Tutup daftarnya saja, jangan ikut menutup panel.
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
        }
    };

    return (
        <div className="text-sm font-semibold">
            <span id={`${id}-label`}>{label}</span>
            <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
                <button
                    type="button"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls={`${id}-list`}
                    aria-labelledby={`${id}-label`}
                    aria-activedescendant={open ? `${id}-${active}` : undefined}
                    onClick={() => (open ? setOpen(false) : show())}
                    onKeyDown={onKeyDown}
                    className={`${inputClass} flex items-center justify-between gap-2 text-left font-normal ${open ? 'border-[#1B3B2B]' : ''}`}
                >
                    <span className="truncate">{selected?.label ?? 'Pilih…'}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {open && (
                    <ul id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`}
                        className="absolute left-0 top-full z-20 mt-2 max-h-60 w-max min-w-full overflow-y-auto rounded-2xl border border-[#EAE3D9] bg-white p-1.5 shadow-xl shadow-[#2B1D16]/10">
                        {options.map((option, index) => (
                            <li key={option.value} id={`${id}-${index}`} role="option" aria-selected={option.value === value}
                                onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setActive(index)} onClick={() => choose(option)}
                                className={`flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-xl px-3 font-medium ${index === active ? 'bg-[#EFE6D8]' : ''} ${option.value === value ? 'text-[#1B3B2B]' : ''}`}>
                                {option.label}
                                {option.value === value && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            {error && <span role="alert" className="mt-1 block text-xs font-medium text-red-700">{error}</span>}
        </div>
    );
}

export function Toggle({ label, checked, onChange }) {
    return (
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-medium">
            {label}
            <input type="checkbox" className="h-5 w-5 accent-[#1B3B2B]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        </label>
    );
}

// <dialog> bawaan: fokus terkunci di dalam dan tombol Esc langsung jalan.
function Modal({ onClose, className, children, ...props }) {
    const ref = useRef(null);

    useEffect(() => {
        if (!ref.current.open) ref.current.showModal();
    }, []);

    return (
        <dialog ref={ref} onClose={onClose} className={`text-[#2B1D16] backdrop:bg-[#2B1D16]/40 ${className}`} {...props}>
            {children}
        </dialog>
    );
}

export function Drawer({ title, onClose, onSubmit, processing, submitLabel = 'Simpan', children }) {
    return (
        <Modal onClose={onClose} aria-label={title} className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-md bg-white p-0 sm:rounded-l-3xl">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    onSubmit();
                }}
                className="flex h-full flex-col"
            >
                <div className="flex items-center justify-between border-b border-[#EAE3D9] py-3 pl-6 pr-3">
                    <h2 className="font-serif text-xl font-semibold">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Tutup" className={iconButton}>
                        <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                </div>
                <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">{children}</div>
                <div className="flex justify-end gap-2 border-t border-[#EAE3D9] px-6 py-4">
                    <button type="button" onClick={onClose} className={ghostButton}>Batal</button>
                    <button type="submit" disabled={processing} className={primaryButton}>
                        {processing ? 'Menyimpan…' : submitLabel}
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export function ConfirmDialog({ title, message, onCancel, onConfirm }) {
    return (
        <Modal onClose={onCancel} aria-label={title} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-white p-6">
            <h2 className="font-serif text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-[#2B1D16]/75">{message}</p>
            <div className="mt-6 flex justify-end gap-2">
                <button type="button" autoFocus onClick={onCancel} className={ghostButton}>Batal</button>
                <button type="button" onClick={onConfirm} className="min-h-11 rounded-full bg-red-700 px-5 text-sm font-semibold text-white">
                    Ya, hapus
                </button>
            </div>
        </Modal>
    );
}
