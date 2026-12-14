import type { ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import type { EditorialImage } from "@/types/content";

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  image: EditorialImage;
  priority?: boolean;
  children?: ReactNode;
};

export function PageHero({
  eyebrow,
  title,
  description,
  image,
  priority = true,
  children,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="container page-hero__grid">
        <Reveal className="page-hero__copy">
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="page-hero__title">{title}</h1>
          {description ? (
            <p className="page-hero__description">{description}</p>
          ) : null}
          {children ? <div className="page-hero__actions">{children}</div> : null}
        </Reveal>
        <Reveal className="page-hero__media" delay={140}>
          <Photo
            src={image.src}
            alt={image.alt}
            ratio="4 / 5"
            sizes="(min-width: 1024px) 44vw, 100vw"
            priority={priority}
            className="page-hero__photo"
          />
          <span className="page-hero__caption">
            Dinar Weddover · Malang
          </span>
        </Reveal>
      </div>
    </section>
  );
}
