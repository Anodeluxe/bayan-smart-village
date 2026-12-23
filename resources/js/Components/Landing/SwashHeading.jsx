// resources/js/Components/Landing/SwashHeading.jsx
// Figma heading motif: first letter of each word in `okemo`, rest in
// Beautique Display Black. Used across every heading in the Figma file.
const SwashHeading = ({ children, as: Tag = "h2", className = "", style, ...rest }) => {
    // String(null) is "null" and String(undefined) is "undefined", so passing a
    // missing value used to print those words straight onto the page. Products
    // are allowed to have no name at all (they can be just a photo), so render
    // nothing at all instead — including the wrapping tag, which would
    // otherwise leave an empty heading in the document outline.
    //
    // Guarding here rather than only at each call site: this component has 15+
    // of them, and any one that forgets is a visible "null" on a public page.
    const text = children === null || children === undefined ? "" : String(children).trim();

    if (text === "") {
        return null;
    }

    const words = text.split(" ");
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
