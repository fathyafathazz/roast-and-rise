import { Link } from '@inertiajs/react';

export function BrandLogo({ href = '/' }) {
    return (
        <Link href={href} aria-label="ROAST & RISE" className="shrink-0">
            <img src="/images/assets/web_icon_bg.png" alt="" className="h-9 w-9 rounded-full" />
        </Link>
    );
}
