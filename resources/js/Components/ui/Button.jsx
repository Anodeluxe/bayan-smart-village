// resources/js/Components/ui/Button.jsx
// Clay-accented button. Renders as <button>, Inertia <Link> (href), or <a> (external).
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "@inertiajs/react";
import { springTap } from "./motion";

const variants = {
    solid:
        "bg-clay text-surface hover:bg-clay-deep shadow-warm-sm",
    outline:
        "border border-clay/40 text-clay hover:bg-clay-tint",
    ghost: "text-ink-soft hover:text-clay hover:bg-clay-tint/60",
    onDark:
        "bg-surface/95 text-ink hover:bg-surface",
    ink: "bg-black text-white shadow-[1.2px_1.2px_3.6px_rgba(0,0,0,0.25)] hover:bg-neutral-800",
};

const sizes = {
    sm: "h-10 px-4 text-sm gap-1.5",
    md: "h-12 px-6 text-sm gap-2",
    lg: "h-14 px-8 text-base gap-2.5",
};

const Button = ({
    children,
    variant = "solid",
    size = "md",
    href,
    external = false,
    className = "",
    icon: IconRight,
    ...props
}) => {
    const reduce = useReducedMotion();
    const cls = `group inline-flex items-center justify-center rounded-full font-semibold tracking-tight transition-colors duration-200 ${variants[variant]} ${sizes[size]} ${className}`;

    const inner = (
        <>
            {children}
            {IconRight && (
                <IconRight
                    size={size === "lg" ? 20 : 18}
                    weight="bold"
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
            )}
        </>
    );

    const motionProps = reduce
        ? {}
        : { whileTap: { scale: 0.97 }, transition: springTap };

    if (href && external) {
        return (
            <motion.a href={href} className={cls} {...motionProps} {...props}>
                {inner}
            </motion.a>
        );
    }
    if (href) {
        return (
            <Link href={href} className="inline-flex">
                <motion.span className={cls} {...motionProps} {...props}>
                    {inner}
                </motion.span>
            </Link>
        );
    }
    return (
        <motion.button className={cls} {...motionProps} {...props}>
            {inner}
        </motion.button>
    );
};

export default Button;
