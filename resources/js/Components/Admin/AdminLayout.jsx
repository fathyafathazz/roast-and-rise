import { useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { LogoutDialog } from '../LogoutDialog';
import { BarChart3, Coffee, ExternalLink, LayoutDashboard, LogOut, MessageSquare, MonitorSmartphone, Ticket, Users } from 'lucide-react';

const MENU = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard, active: (path) => path === '/admin' },
    { label: 'Produk', href: '/admin/catalog', icon: Coffee, active: (path, tab) => path === '/admin/catalog' && !['vouchers', 'reviews'].includes(tab) },
    { label: 'Voucher', href: '/admin/catalog?tab=vouchers', icon: Ticket, active: (path, tab) => tab === 'vouchers' },
    { label: 'Ulasan', href: '/admin/catalog?tab=reviews', icon: MessageSquare, active: (path, tab) => tab === 'reviews' },
    { label: 'Tim', href: '/admin/team', icon: Users, active: (path) => path === '/admin/team' },
    { label: 'Laporan', href: '/admin/reports', icon: BarChart3, active: (path) => path === '/admin/reports' },
];

function Logo() {
    return (
        <Link
            href="/admin"
            aria-label="ROAST & RISE, ke Dashboard"
            className="block h-12 w-12 shrink-0 overflow-hidden rounded-2xl"
        >
            <img src="/images/assets/web_icon_bg.png" alt="" className="h-full w-full object-cover" />
        </Link>
    );
}

// Label: selalu tampil di HP & tablet (tidak ada hover), jadi tooltip di desktop.
function RailItem({ icon: Icon, label, active = false, as: Tag = Link, ...props }) {
    return (
        <Tag
            {...props}
            aria-current={active ? 'page' : undefined}
            className={`group relative flex min-h-12 min-w-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C47344] lg:h-12 lg:w-12 lg:min-w-0 ${
                active ? 'bg-[#1B3B2B] text-white' : 'text-[#2B1D16]/65 hover:bg-[#EFE6D8] hover:text-[#2B1D16]'
            }`}
        >
            <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            <span className="text-[11px] font-semibold leading-none lg:pointer-events-none lg:absolute lg:left-full lg:z-50 lg:ml-3 lg:whitespace-nowrap lg:rounded-lg lg:bg-[#2B1D16] lg:px-2.5 lg:py-2 lg:text-xs lg:text-white lg:opacity-0 lg:transition-opacity lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
                {label}
            </span>
        </Tag>
    );
}

function UtilityItems({ onLogout }) {
    return (
        <>
            <RailItem icon={MonitorSmartphone} label="Kasir" href="/pos" />
            <RailItem icon={ExternalLink} label="Website" as="a" href="/" />
            <RailItem icon={LogOut} label="Keluar" as="button" type="button" onClick={onLogout} />
        </>
    );
}

export default function AdminLayout({ title, tabTitle = title, subtitle, actions, children }) {
    const { url, props } = usePage();
    const logoutRef = useRef(null);
    const [path, query = ''] = url.split('?');
    const tab = new URLSearchParams(query).get('tab');
    const items = MENU.map((item) => (
        <RailItem key={item.label} icon={item.icon} label={item.label} href={item.href} active={item.active(path, tab)} />
    ));

    return (
        <div className="min-h-screen bg-[#FAF7F2] text-[#2B1D16]">
            <Head title={`${tabTitle} · Admin`} />

            <aside className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col items-center gap-1 border-r border-[#EAE3D9] bg-white py-4 md:flex">
                <Logo />
                <nav aria-label="Menu admin" className="mt-5 flex flex-col items-center gap-1.5">{items}</nav>
                <div className="mt-auto flex flex-col items-center gap-1.5">
                    <UtilityItems onLogout={() => logoutRef.current.showModal()} />
                </div>
            </aside>

            <div className="pb-24 md:pb-0 md:pl-20">
                <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pb-2 pt-5 sm:px-6 lg:px-8 lg:pt-8">
                    <div className="flex items-center gap-3">
                        <div className="md:hidden">
                            <Logo />
                        </div>
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8F3F22]">Roast &amp; Rise</p>
                            <h1 className="font-serif text-2xl font-semibold leading-tight sm:text-3xl">{title}</h1>
                            {subtitle && <p className="text-sm text-[#2B1D16]/65">{subtitle}</p>}
                        </div>
                    </div>
                    {actions}
                    <div className="flex w-full justify-end gap-1 md:hidden">
                        <UtilityItems onLogout={() => logoutRef.current.showModal()} />
                    </div>
                </header>
                <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
                    {props.flash?.success && (
                        <p role="status" className="mb-4 rounded-2xl bg-[#E3EADB] px-4 py-3 text-sm font-medium text-[#1B3B2B]">
                            {props.flash.success}
                        </p>
                    )}
                    {children}
                </main>
            </div>

            <LogoutDialog ref={logoutRef} message="Kamu perlu masuk lagi untuk membuka halaman admin." />

            <nav aria-label="Menu admin" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-[#EAE3D9] bg-white px-2 py-2 md:hidden">
                {items}
            </nav>
        </div>
    );
}
