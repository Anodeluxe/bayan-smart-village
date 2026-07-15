// resources/js/Components/ui/motion.js
// Shared motion constants — single source for springs/stagger. See DESIGN.md (Motion).

export const spring = { type: "spring", stiffness: 120, damping: 22 };
export const springTap = { type: "spring", stiffness: 400, damping: 30 };
export const springHero = { type: "spring", stiffness: 60, damping: 18 };

export const STAGGER = 0.07;
export const INITIAL_DELAY = 0.1;

// Reveal variants for staggered in-view sequences.
export const revealParent = {
    hidden: {},
    show: {
        transition: { staggerChildren: STAGGER, delayChildren: INITIAL_DELAY },
    },
};

export const revealChild = {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: spring },
};
