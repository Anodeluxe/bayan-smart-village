// resources/js/Components/ui/Badge.jsx
// Small status / category pill. See DESIGN.md (Color).

const tones = {
    neutral: "bg-surface text-ink-soft border border-border",
    clay: "bg-clay-tint text-clay-deep border border-clay/20",
    indigo: "bg-indigo-tint text-indigo border border-indigo/20",
    success: "bg-success-tint text-success border border-success/20",
    warning: "bg-warning-tint text-warning border border-warning/25",
    error: "bg-error-tint text-error border border-error/20",
};

// Maps Offer.availability enum -> tone + label
export const availabilityMeta = {
    available: { tone: "success", label: "Available" },
    out_of_stock: { tone: "error", label: "Out of stock" },
    seasonal: { tone: "warning", label: "Seasonal" },
    on_demand: { tone: "indigo", label: "Made to order" },
};

const Badge = ({ children, tone = "neutral", className = "", icon: IconLeft }) => (
    <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
        {IconLeft && <IconLeft size={13} weight="fill" />}
        {children}
    </span>
);

export const AvailabilityBadge = ({ availability, className = "" }) => {
    const meta = availabilityMeta[availability];
    if (!meta) return null;
    return (
        <Badge tone={meta.tone} className={className}>
            {meta.label}
        </Badge>
    );
};

export default Badge;
