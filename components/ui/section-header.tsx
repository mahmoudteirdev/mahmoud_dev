export const SectionHeader = ({
    title,
    className = "",
    as: Tag = "h2",
}: {
    title: string;
    className?: string;
    as?: "h1" | "h2";
}) => (
    <div className={`mb-20 inline-block bg-black text-white p-4 md:p-6 neo-shadow ${className}`}>
        <Tag className="text-3xl md:text-5xl font-extrabold uppercase italic leading-tight md:leading-none">
            {title}
        </Tag>
    </div>
);
