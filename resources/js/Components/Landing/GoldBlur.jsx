// resources/js/Components/Landing/GoldBlur.jsx
// Decorative amber radial-gradient blur, matching the soft glow shapes
// scattered behind sections throughout the Figma file.
const GoldBlur = ({ className = "" }) => (
    <div
        aria-hidden="true"
        className={`pointer-events-none absolute -z-10 rounded-full blur-3xl ${className}`}
        style={{
            background:
                "radial-gradient(circle, rgba(249,206,108,0.45) 0%, rgba(199,152,5,0) 70%)",
        }}
    />
);

export default GoldBlur;
