// resources/js/Components/Cards/BaseCard.jsx
// Light editorial surface card. Single depth, hairline border, warm hover lift.
// Animates transform/opacity only; reduced-motion safe.
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@inertiajs/react";
import { useInView } from "react-intersection-observer";
import { spring, STAGGER } from "@/Components/ui/motion";

const BaseCard = ({
    children,
    href,
    index = 0,
    className = "",
    hoverEffects = true,
    ...props
}) => {
    const reduce = useReducedMotion();
    const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

    const content = (
        <motion.div
            ref={ref}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ ...spring, delay: reduce ? 0 : (index % 8) * STAGGER }}
            whileHover={hoverEffects && !reduce ? { y: -6 } : undefined}
            className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-warm-sm transition-shadow duration-300 hover:border-border-strong hover:shadow-warm ${className}`}
            {...props}
        >
            {children}
        </motion.div>
    );

    return href ? (
        <Link href={href} className="block h-full">
            {content}
        </Link>
    ) : (
        content
    );
};

export default BaseCard;
