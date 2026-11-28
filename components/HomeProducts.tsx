import Image from "next/image";
import Link, { type LinkProps } from "next/link";
import { discountPercent } from "@/lib/drafts/home";
import { productImages } from "@/lib/drafts/images";
import { productDrafts } from "@/lib/drafts/products";
import { buildAltText } from "@/lib/images/alt-text";
import { formatCurrency } from "@/lib/utilities/format";
import styles from "./HomeProducts.module.css";
import motion from "./motion.module.css";

/** Draft product cards. Products under a regulatory hold are never listed. */
export function HomeProducts() {
  const products = productDrafts.filter((product) => !product.holdNotice);

  return (
    <ul className={styles.grid}>
      {products.map(({ slug, name, packSize, prices, seo }) => {
        const image = productImages[slug];
        const price = prices[0];
        return (
          <li key={slug} className={`${styles.card} ${motion.reveal}`}>
            <div className={styles.media}>
              {image ? (
                <Image
                  src={image.src}
                  alt={buildAltText({ description: image.alt })}
                  sizes="(min-width: 1000px) 270px, (min-width: 600px) 45vw, 100vw"
                />
              ) : (
                <p className={styles.noImage}>Product photo coming soon</p>
              )}
              {price && (
                <span className={styles.badge}>{discountPercent(price)}% off</span>
              )}
            </div>
            <div className={styles.info}>
              {packSize && <p className={styles.pack}>{packSize}</p>}
              <h3 className={styles.name}>{name}</h3>
              {price && (
                <>
                  <p className={styles.price}>
                    <ins>
                      <span className={styles.hidden}>Offer price </span>
                      {formatCurrency(price.offerPrice)}
                    </ins>
                    <del>
                      <span className={styles.hidden}>Regular price </span>
                      {formatCurrency(price.regularPrice)}
                    </del>
                  </p>
                  <p className={styles.saving}>You save {formatCurrency(price.regularPrice - price.offerPrice)}</p>
                </>
              )}
              <Link href={seo.path as LinkProps<string>["href"]} className={styles.link}>
                View details<span className={styles.hidden}> for {name}</span>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                  <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth={2} />
                </svg>
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
