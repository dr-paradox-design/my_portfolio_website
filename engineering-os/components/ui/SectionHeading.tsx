interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  centered?: boolean;
  /** The page's own title is the h1; section titles within a page stay h2. */
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  centered,
  as: Heading = "h2",
}: SectionHeadingProps) {
  return (
    <div className={centered ? "text-center" : ""}>
      {/* `.marker` draws the short copper rule via ::before — see globals.css.
          It replaced a gradient-to-transparent rule, which faded out because
          it had nowhere to end. A drawing's section marker is a definite
          length: it starts, it stops. */}
      {eyebrow && (
        <p
          className={`marker field mb-3 text-copper-400 ${
            centered ? "justify-center" : ""
          }`}
        >
          {eyebrow}
        </p>
      )}

      <Heading className="text-2xl font-semibold tracking-tight text-board-50 sm:text-3xl">
        {title}
      </Heading>

      {description && (
        <p
          className={`mt-3 max-w-2xl leading-relaxed text-board-400 ${
            centered ? "mx-auto" : ""
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
