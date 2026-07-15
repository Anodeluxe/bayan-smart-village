// resources/js/Components/ui/Container.jsx
// Editorial page container — see DESIGN.md (Layout).

const Container = ({ as: Tag = "div", className = "", children, ...props }) => (
    <Tag
        className={`mx-auto w-full max-w-[1320px] px-5 md:px-10 ${className}`}
        {...props}
    >
        {children}
    </Tag>
);

export default Container;
