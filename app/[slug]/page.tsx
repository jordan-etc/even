import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link, { type LinkProps } from "next/link";
import { notFound } from "next/navigation";
import faceWash from "@/assets/products/eventone-4-face-wash.webp";
import bodyMilk from "@/assets/products/eventone-c-body-milk.webp";
import cream from "@/assets/products/eventone-c-cream.webp";
import tablets from "@/assets/products/eventone-c-tablets-1000mg.webp";
import { env } from "@/config/env";
import { productDrafts } from "@/lib/drafts/products";
import { buildAltText } from "@/lib/images/alt-text";
import { buildMetadata } from "@/lib/seo";
import { formatCurrency } from "@/lib/utilities/format";

const images: Record<string, { src: StaticImageData; alt: string }> = {
  "even-tone-c-cream-price-in-pakistan": { src: cream, alt: "Eventone-C Cream tube beside its carton" },
  "eventone-4-face-wash": { src: faceWash, alt: "Eventone 4 Lightening Face Wash bottle beside its carton" },
  "eventone-c-body-milk": { src: bodyMilk, alt: "Eventone-C Body Milk tube beside its red and white carton" },
  "eventone-c-tablets-1000mg": { src: tablets, alt: "Eventone-C 1gm tablets, carton of 10" },
};

// Draft previews only: production builds generate none of these routes.
export const dynamicParams = false;

export function generateStaticParams() {
  return env.isProduction ? [] : productDrafts.map(({ slug }) => ({ slug }));
}

async function findDraft(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const product = env.isProduction ? undefined : productDrafts.find((p) => p.slug === slug);
  return product ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  return buildMetadata((await findDraft(params)).seo);
}

export default async function ProductDraftPage({ params }: PageProps<"/[slug]">) {
  const product = await findDraft(params);
  const image = images[product.slug];
  const [title, ...sections] = product.sections;
  return (
    <article>
      {product.holdNotice && (
        <p role="note">
          <strong>{product.holdNotice.text}</strong> <a href={product.holdNotice.url}>Read the DRAP alert</a>
        </p>
      )}
      <h1>{title?.heading}</h1>
      {image && (
        <Image
          src={image.src}
          alt={buildAltText({ description: image.alt })}
          width={600}
          height={600}
          sizes="(max-width: 600px) 100vw, 600px"
          loading="eager"
          fetchPriority="high"
        />
      )}
      <p>{title?.text}</p>
      {product.variants && (
        <nav aria-label="Strength">
          <p>Strength:</p>
          <ul>
            {product.variants.map(({ path, label }) => (
              <li key={path}>
                {path === product.seo.path ? (
                  <strong aria-current="page">{label} (selected)</strong>
                ) : (
                  <Link href={path as LinkProps<string>["href"]}>{label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      )}
      {product.packSize && <p>Pack size: {product.packSize}</p>}
      {product.prices.map(({ label, regularPrice, offerPrice }) => (
        <p key={offerPrice}>
          {label && `${label}: `}Regular price <del>{formatCurrency(regularPrice)}</del>, offer price{" "}
          <ins>{formatCurrency(offerPrice)}</ins>
        </p>
      ))}
      {sections.map(({ level, heading, text }) => {
        const Heading = level === 2 ? "h2" : "h3";
        return (
          <section key={heading}>
            <Heading>{heading}</Heading>
            <p>{text}</p>
          </section>
        );
      })}
    </article>
  );
}
