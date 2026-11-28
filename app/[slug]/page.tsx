import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { notFound } from "next/navigation";
import faceWash from "@/assets/products/eventone-4-face-wash.webp";
import bodyMilk from "@/assets/products/eventone-c-body-milk.webp";
import tablets from "@/assets/products/eventone-c-tablets-1000mg.webp";
import { env } from "@/config/env";
import { productDrafts } from "@/lib/drafts/products";
import { buildAltText } from "@/lib/images/alt-text";
import { buildMetadata } from "@/lib/seo";
import { formatCurrency } from "@/lib/utilities/format";

const images: Record<string, { src: StaticImageData; alt: string }> = {
  "eventone-4-face-wash": { src: faceWash, alt: "Eventone 4 Lightening Face Wash bottle beside its carton" },
  "eventone-c-body-milk": { src: bodyMilk, alt: "Eventone-C Body Milk tube beside its red and white carton" },
  "eventone-c-tablets": { src: tablets, alt: "Eventone-C 1gm tablets, carton of 10" },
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
  const prices = [
    { label: product.priceNote, regularPrice: product.regularPrice, offerPrice: product.offerPrice },
    ...(product.otherPrices ?? []),
  ];
  return (
    <article>
      <h1>{product.heading}</h1>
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
      <p>{product.intro}</p>
      {prices.map(({ label, regularPrice, offerPrice }) => (
        <p key={offerPrice}>
          {label && `${label}: `}Regular price <del>{formatCurrency(regularPrice)}</del>, offer price{" "}
          <ins>{formatCurrency(offerPrice)}</ins>
        </p>
      ))}
      {product.sections.map(({ level, heading, text }) => {
        const Heading = level === 2 ? "h2" : "h3";
        return (
          <section key={heading}>
            <Heading>{heading}</Heading>
            {text && <p>{text}</p>}
          </section>
        );
      })}
    </article>
  );
}
