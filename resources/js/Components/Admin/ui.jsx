import { useEffect, useId, useRef, useState } from 'react';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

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

const toIso = (date) => date.toISOString().slice(0, 10);
export const todayWib = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
export const formatDate = (iso, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString('id-ID', { ...options, timeZone: 'UTC' });

// Pengganti <input type="date"> bawaan. Nilainya string YYYY-MM-DD.
export function DatePicker({ label, value, onChange, error, placeholder = 'Pilih tanggal', clearable = false }) {
    const [open, setOpen] = useState(false);
    const [alignRight, setAlignRight] = useState(false);
    const popup = useRef(null);
    const [month, setMonth] = useState(() => (value || todayWib()).slice(0, 7));
    const [year, monthNumber] = month.split('-').map(Number);
    const offset = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    const shift = (step) => setMonth(toIso(new Date(Date.UTC(year, monthNumber - 1 + step, 1))).slice(0, 7));
    // Kalender digeser ke kiri kalau mepet tepi layar, lalu digulir sampai kelihatan utuh.
    useEffect(() => {
        if (!open) return;
        const { left, width } = popup.current.parentElement.getBoundingClientRect();
        setAlignRight(left + popup.current.offsetWidth > window.innerWidth - 16 && left + width >= popup.current.offsetWidth);
        popup.current.scrollIntoView({ block: 'nearest' });
    }, [open]);

    const choose = (iso) => {
        onChange(iso);
        setOpen(false);
    };

    return (
        <div
            className="relative text-sm font-semibold"
            onKeyDown={(e) => {
                if (open && e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen(false);
                }
            }}
            onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
        >
            <span>{label}</span>
            <button
                type="button"
                aria-expanded={open}
                onClick={() => {
                    if (!open) setMonth((value || todayWib()).slice(0, 7));
                    setOpen(!open);
                }}
                className={`${inputClass} flex items-center justify-between gap-3 text-left font-normal`}
            >
                <span className={value ? '' : 'text-[#2B1D16]/50'}>{value ? formatDate(value) : placeholder}</span>
                <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            {open && (
                // preventDefault menjaga fokus tetap di dalam saat tombol diklik (Safari).
                <div ref={popup} onMouseDown={(e) => e.preventDefault()} className={`${alignRight ? 'right-0' : 'left-0'} absolute top-full z-30 mt-2 w-[19rem] rounded-2xl border border-[#EAE3D9] bg-white p-3 shadow-xl shadow-[#2B1D16]/10`}>
                    <div className="flex items-center justify-between">
                        <button type="button" className={iconButton} onClick={() => shift(-1)} aria-label="Bulan sebelumnya"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
                        <p className="font-serif text-base">{formatDate(`${month}-01`, { month: 'long', year: 'numeric' })}</p>
                        <button type="button" className={iconButton} onClick={() => shift(1)} aria-label="Bulan berikutnya"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                    <div className="mt-1 grid grid-cols-7 text-center text-xs text-[#2B1D16]/60">
                        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => <span key={d} className="py-1">{d}</span>)}
                    </div>
                    <div className="grid grid-cols-7">
                        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
                        {Array.from({ length: days }, (_, i) => {
                            const iso = `${month}-${String(i + 1).padStart(2, '0')}`;
                            return (
                                <button key={iso} type="button" onClick={() => choose(iso)} aria-label={formatDate(iso)} aria-pressed={iso === value}
                                    className={`h-10 rounded-full text-sm font-medium tabular-nums ${iso === value ? 'bg-[#1B3B2B] text-white' : 'hover:bg-[#EFE6D8]'} ${iso === todayWib() && iso !== value ? 'ring-1 ring-[#C47344]' : ''}`}>
                                    {i + 1}
                                </button>
                            );
                        })}
                    </div>
                    {clearable && value && (
                        <button type="button" onClick={() => choose('')} className="mt-2 min-h-10 w-full rounded-full text-sm font-semibold text-[#8F3F22] hover:bg-[#F8E1D0]">
                            Hapus tanggal
                        </button>
                    )}
                </div>
            )}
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

export function ConfirmDialog({ title, message, confirmLabel = 'Ya, hapus', confirmClass = 'bg-red-700', onCancel, onConfirm, children }) {
    return (
        <Modal onClose={onCancel} aria-label={title} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-white p-6">
            <h2 className="font-serif text-xl font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-[#2B1D16]/75">{message}</p>
            {children}
            <div className="mt-6 flex justify-end gap-2">
                <button type="button" autoFocus onClick={onCancel} className={ghostButton}>Batal</button>
                <button type="button" onClick={onConfirm} className={`min-h-11 rounded-full px-5 text-sm font-semibold text-white ${confirmClass}`}>
                    {confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
