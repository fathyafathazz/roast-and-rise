export function WaveDivider({ fill = '#EFE6D8', bg = '#FAF7F2', flip = false }) {
    return (
        <div
            className="w-full overflow-hidden leading-none select-none"
            style={{ backgroundColor: bg }}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 1440 96"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className={`block h-10 w-full sm:h-14 lg:h-20 ${flip ? 'rotate-180' : ''}`}
                preserveAspectRatio="none"
            >
                <path
                    d="M0 44C210 92 410 8 720 44C1030 80 1230 12 1440 48V96H0V44Z"
                    fill={fill}
                />
            </svg>
        </div>
    );
}
