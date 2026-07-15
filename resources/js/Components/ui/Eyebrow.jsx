// resources/js/Components/ui/Eyebrow.jsx
// Small tracked label above headings. Default clay; `tone="indigo"` for cultural
// (tenun) eyebrows. See DESIGN.md (Typography).

const tones = {
    clay: "text-clay",
    indigo: "text-indigo",
    muted: "text-muted",
};

const Eyebrow = ({ children, tone = "clay", withRule = true, className = "" }) => (
    <span
        className={`inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] ${tones[tone]} ${className}`}
    >
        {withRule && (
            <span
                aria-hidden="true"
                className="h-px w-7"
                style={{ backgroundColor: "currentColor" }}
            />
        )}
        {children}
    </span>
);

export default Eyebrow;
