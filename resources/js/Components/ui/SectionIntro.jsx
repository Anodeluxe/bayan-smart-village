// resources/js/Components/ui/SectionIntro.jsx
// Editorial section heading: eyebrow + Fraunces H2 + optional lede, left-aligned.
// Replaces the old centered SectionHeader + animated underline.
import Eyebrow from "./Eyebrow";
import Reveal from "./Reveal";

const SectionIntro = ({
    eyebrow,
    eyebrowTone = "clay",
    title,
    lede,
    align = "left",
    as = "h2",
    action,
    className = "",
}) => {
    const Heading = as;
    const isCenter = align === "center";
    return (
        <Reveal
            className={`flex flex-col gap-5 ${
                isCenter ? "items-center text-center" : ""
            } ${
                action && !isCenter
                    ? "md:flex-row md:items-end md:justify-between"
                    : ""
            } ${className}`}
        >
            <div className={`flex flex-col gap-4 ${isCenter ? "items-center" : ""}`}>
                {eyebrow && <Eyebrow tone={eyebrowTone}>{eyebrow}</Eyebrow>}
                <Heading
                    className={`font-display text-3xl leading-[1.02] tracking-tight text-ink md:text-5xl ${
                        isCenter ? "max-w-2xl" : "max-w-[18ch]"
                    }`}
                >
                    {title}
                </Heading>
                {lede && (
                    <p
                        className={`text-base leading-relaxed text-muted md:text-lg ${
                            isCenter ? "max-w-2xl" : "max-w-[58ch]"
                        }`}
                    >
                        {lede}
                    </p>
                )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </Reveal>
    );
};

export default SectionIntro;
