import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link, { type LinkProps } from "next/link";
import { notFound } from "next/navigation";
import faceWash from "@/assets/products/eventone-4-face-wash.webp";
import bodyMilk from "@/assets/products/eventone-c-body-milk.webp";
import cream from "@/assets/products/eventone-c-cream.webp";
import tablets from "@/assets/products/eventone-c-tablets-1000mg.webp";
import { JsonLd } from "@/components/JsonLd";
import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import { deliveryInfo } from "@/lib/drafts/delivery";
import { productDrafts, type Price } from "@/lib/drafts/products";
import { buildAltText } from "@/lib/images/alt-text";
import { breadcrumbSchema } from "@/lib/schema/page";
import { buildMetadata } from "@/lib/seo";
import { formatCurrency } from "@/lib/utilities/format";
import { bodyFont, headingFont } from "./fonts";
import styles from "./product.module.css";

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

function PriceLine({ regularPrice, offerPrice }: Price) {
  const saving = Math.round((1 - offerPrice / regularPrice) * 100);
  return (
    <p className={styles.price}>
      <span>
        Offer price <ins>{formatCurrency(offerPrice)}</ins>
      </span>
      <span>
        Regular price <del>{formatCurrency(regularPrice)}</del>
      </span>
      <span className={styles.badge}>{saving}% off</span>
    </p>
  );
}

export default async function ProductDraftPage({ params }: PageProps<"/[slug]">) {
  const product = await findDraft(params);
  const image = images[product.slug];
  const [title, ...sections] = product.sections;
  const faqStart = sections.findIndex((s) => s.heading === "Frequently Asked Questions");
  const onSale = product.prices.length > 0;

  return (
    <div className={`${styles.page} ${headingFont.variable} ${bodyFont.variable}`}>
      <JsonLd nodes={[breadcrumbSchema([{ name: product.name, path: product.seo.path }])]} />
      <div className={styles.brandBar}>{siteConfig.name}</div>
      <article>
        <div className={styles.container}>
          <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">{product.name}</li>
            </ol>
          </nav>

          {product.holdNotice && (
            <p role="note" className={styles.alert}>
              <strong>{product.holdNotice.text}</strong> <a href={product.holdNotice.url}>Read the DRAP alert</a>
            </p>
          )}

          <div className={styles.hero}>
            <div className={styles.media}>
              {image ? (
                <Image
                  src={image.src}
                  alt={buildAltText({ description: image.alt })}
                  sizes="(min-width: 900px) 560px, 100vw"
                  loading="eager"
                  fetchPriority="high"
                />
              ) : (
                <p className={styles.noImage}>Product photo coming soon</p>
              )}
            </div>

            <div>
              <p className={styles.eyebrow}>Pharma Health</p>
              <h1 className={styles.title}>{title?.heading}</h1>
              <p className={styles.intro}>{title?.text}</p>

              {onSale && (
                <div className={styles.prices}>
                  {product.prices.map((price) => (
                    <PriceLine key={price.offerPrice} {...price} />
                  ))}
                </div>
              )}

              {product.variants && (
                <nav aria-label="Strength" className={styles.variants}>
                  <p className={styles.label}>Strength</p>
                  <ul>
                    {product.variants.map(({ path, label }) => (
                      <li key={path}>
                        {path === product.seo.path ? (
                          <strong aria-current="page">{label}</strong>
                        ) : (
                          <Link href={path as LinkProps<string>["href"]}>{label}</Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              <ul className={styles.facts}>
                {product.packSize && <li>Pack size: {product.packSize}</li>}
                {onSale && <li>{deliveryInfo.freeShipping}</li>}
                {onSale && <li>Online ordering is not yet available.</li>}
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.details}>
          <div className={styles.container}>
            <div className={styles.content}>
              {sections.map(({ level, heading, text }, index) => {
                if (faqStart >= 0 && index > faqStart) {
                  return (
                    <details key={heading} className={styles.faq}>
                      <summary>
                        <h3>{heading}</h3>
                      </summary>
                      <p>{text}</p>
                    </details>
                  );
                }
                const Heading = level === 2 ? "h2" : "h3";
                return (
                  <section key={heading}>
                    <Heading>{heading}</Heading>
                    <p>{text}</p>
                  </section>
                );
              })}
              {onSale && (
                <section>
                  <h2>Delivery and Returns</h2>
                  <p>{deliveryInfo.times}</p>
                  <p>{deliveryInfo.freeShipping}</p>
                  <p>{deliveryInfo.returns}</p>
                </section>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
