// resources/js/Components/ui/Icon.jsx
// Thin Phosphor wrapper to standardize stroke weight + size. No emojis anywhere.
// Usage: import { ArrowRight } from "@phosphor-icons/react"; <Icon as={ArrowRight} />
const Icon = ({ as: Glyph, size = 20, weight = "regular", className = "", ...props }) => {
    if (!Glyph) return null;
    return <Glyph size={size} weight={weight} className={className} {...props} />;
};

export default Icon;
