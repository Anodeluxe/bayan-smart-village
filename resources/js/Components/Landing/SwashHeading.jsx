// resources/js/Components/Landing/SwashHeading.jsx
// Figma heading motif: first letter of each word in `okemo`, rest in
// Beautique Display Black. Used across every heading in the Figma file.
const SwashHeading = ({ children, as: Tag = "h2", className = "", style, ...rest }) => {
    const words = String(children).split(" ");
    return (
        <Tag className={`font-beautique font-black text-black ${className}`} style={style} {...rest}>
            {words.map((word, i) => (
                <span key={i}>
                    <span className="font-okemo font-normal">{word.charAt(0)}</span>
                    <span>{word.slice(1)}</span>
                    {i < words.length - 1 ? " " : ""}
                </span>
            ))}
        </Tag>
    );
};

export default SwashHeading;
