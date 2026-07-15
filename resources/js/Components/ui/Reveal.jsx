// resources/js/Components/ui/Reveal.jsx
// Reduced-motion-aware in-view reveal. Wrap a block (Reveal) or a list whose
// direct children should stagger (Reveal stagger). See DESIGN.md (Motion).
import { motion, useReducedMotion } from "framer-motion";
import { revealChild, revealParent, spring } from "./motion";

const Reveal = ({
    children,
    as: Tag = "div",
    stagger = false,
    delay = 0,
    y = 18,
    className = "",
    once = true,
    amount = 0.25,
    ...props
}) => {
    const reduce = useReducedMotion();
    const MotionTag = motion[Tag] || motion.div;

    if (reduce) {
        return (
            <MotionTag className={className} {...props}>
                {children}
            </MotionTag>
        );
    }

    if (stagger) {
        return (
            <MotionTag
                className={className}
                variants={revealParent}
                initial="hidden"
                whileInView="show"
                viewport={{ once, amount }}
                {...props}
            >
                {children}
            </MotionTag>
        );
    }

    return (
        <MotionTag
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once, amount }}
            transition={{ ...spring, delay }}
            {...props}
        >
            {children}
        </MotionTag>
    );
};

// A staggered child. Use inside <Reveal stagger>.
export const RevealItem = ({
    children,
    as: Tag = "div",
    className = "",
    ...props
}) => {
    const reduce = useReducedMotion();
    const MotionTag = motion[Tag] || motion.div;
    if (reduce) {
        return (
            <MotionTag className={className} {...props}>
                {children}
            </MotionTag>
        );
    }
    return (
        <MotionTag className={className} variants={revealChild} {...props}>
            {children}
        </MotionTag>
    );
};

export default Reveal;
