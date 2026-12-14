import { createElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2" | "h3";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "dark",
  as = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "section-heading",
        align === "center" && "section-heading--center",
        tone === "light" && "section-heading--light",
        className,
      )}
    >
      {eyebrow ? (
        <p className="eyebrow">
          <span className="eyebrow__rule" aria-hidden="true" />
          {eyebrow}
        </p>
      ) : null}
      {createElement(as, { className: "section-heading__title" }, title)}
      {description ? (
        <p className="section-heading__description">{description}</p>
      ) : null}
    </div>
  );
}
