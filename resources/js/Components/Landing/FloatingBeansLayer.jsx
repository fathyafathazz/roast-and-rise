import { motion, useReducedMotion } from 'framer-motion';

function CoffeeBeanSvg({ className = '' }) {
    return (
        <svg viewBox="0 0 48 32" fill="none" className={className}>
            <ellipse cx="24" cy="16" rx="22" ry="14" fill="#3B2419" />
            <path
                d="M7 16C15 11 33 21 41 16"
                stroke="#FAF7F2"
                strokeOpacity="0.35"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

const BEANS = [
    { id: 1, top: '14%', left: '3%', size: 'w-9', rotate: -22, delay: 0 },
    { id: 2, top: '34%', right: '4%', size: 'w-8', rotate: 28, delay: 0.4 },
    { id: 3, top: '68%', left: '2.5%', size: 'w-7', rotate: 16, delay: 0.8 },
];

/**
 * Single decorative coffee-bean layer.
 * Uses transform & opacity only, respects useReducedMotion, and stays hidden on mobile
 * so text legibility and mobile performance remain undisturbed.
 */
export function FloatingBeansLayer() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <div
            className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
            aria-hidden="true"
        >
            {BEANS.map((bean) => (
                <motion.div
                    key={bean.id}
                    className={`absolute opacity-15 ${bean.size}`}
                    style={{
                        top: bean.top,
                        left: bean.left,
                        right: bean.right,
                        rotate: `${bean.rotate}deg`,
                    }}
                    animate={
                        shouldReduceMotion
                            ? undefined
                            : {
                                  y: [0, -10, 0],
                                  opacity: [0.13, 0.2, 0.13],
                              }
                    }
                    transition={
                        shouldReduceMotion
                            ? undefined
                            : {
                                  duration: 7,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                  delay: bean.delay,
                              }
                    }
                >
                    <CoffeeBeanSvg className="h-auto w-full" />
                </motion.div>
            ))}
        </div>
    );
}
