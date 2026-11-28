import Image from "next/image";
import Link, { type LinkProps } from "next/link";
import type { ReactNode } from "react";
import { bodyFont, headingFont } from "@/app/[slug]/fonts";
import { HomeFooter } from "@/components/HomeFooter";
import { HomeProducts } from "@/components/HomeProducts";
import { Icon, type IconName } from "@/components/Icon";
import { siteConfig } from "@/config/site";
import { deliveryInfo } from "@/lib/drafts/delivery";
import {
  about,
  authenticityChecks,
  discountPercent,
  faqs,
  FEATURED_SLUG,
  HERO_SLUGS,
  heroLead,
  howItWorks,
  productRanges,
  reasons,
  spotlight,
  steps,
} from "@/lib/drafts/home";
import { productImages } from "@/lib/drafts/images";
import { productDrafts, type ProductDraft } from "@/lib/drafts/products";
import { testimonials } from "@/lib/drafts/testimonials";
import { buildAltText } from "@/lib/images/alt-text";
import { formatCurrency } from "@/lib/utilities/format";
import styles from "./HomeSections.module.css";
import motion from "./motion.module.css";

const href = (path: string) => path as LinkProps<string>["href"];

const navLinks = [
  { id: "home-products", label: "Products" },
  { id: "home-featured", label: "Featured" },
  { id: "home-about", label: "About" },
  { id: "home-ingredients", label: "Ingredients" },
  { id: "home-why", label: "Why us" },
  { id: "home-faq", label: "FAQ" },
  { id: "home-contact", label: "Contact" },
];

function Photo({ slug, sizes, eager = false }: { slug: string; sizes: string; eager?: boolean }) {
  const image = productImages[slug];
  if (!image) return null;
  return (
    <Image
      src={image.src}
      alt={buildAltText({ description: image.alt })}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={styles.photo}
    />
  );
}

function SectionHead(props: { id: string; eyebrow: string; title: ReactNode; intro?: string; center?: boolean }) {
  return (
    <div className={`${styles.head} ${props.center ? styles.center : ""}`}>
      <p className={styles.eyebrow}>{props.eyebrow}</p>
      <h2 id={props.id} className={styles.heading}>
        {props.title}
      </h2>
      {props.intro && <p className={styles.intro}>{props.intro}</p>}
    </div>
  );
}

function Featured({ product }: { product: ProductDraft }) {
  const price = product.prices[0];
  if (!price) return null;
  const section = (word: string) => product.sections.find((s) => s.level === 2 && s.heading.includes(word));
  const benefits = section("Benefits");
  const range = productRanges.find((r) => r.slugs.includes(product.slug));
  const details = [
    { title: "How to use", text: section("How to Use")?.text },
    { title: "Ingredients", text: section("Ingredients")?.text },
  ];

  return (
    <section className={styles.section} aria-labelledby="home-featured">
      <div className={`${styles.container} ${styles.featured}`}>
        <div className={styles.featuredMedia}>
          <Photo slug={product.slug} sizes="(min-width: 900px) 580px, 100vw" />
          <p className={styles.sticker}>{discountPercent(price)}% off</p>
        </div>

        <div className={styles.featuredInfo}>
          <h2 id="home-featured" className={styles.heading}>
            <span className={styles.eyebrow}>Featured product{range && ` · ${range.type}`}</span>
            <span className={styles.headingLine}>{product.name}</span>
          </h2>
          <div>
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
            <p className={styles.save}>You save {formatCurrency(price.regularPrice - price.offerPrice)}</p>
          </div>
          {benefits && <p className={styles.muted}>{benefits.text}</p>}

          {range && (
            <div>
              <p className={styles.label}>Key ingredients</p>
              <ul className={styles.chips}>
                {range.ingredients.map((ingredient) => (
                  <li key={ingredient}>{ingredient}</li>
                ))}
              </ul>
            </div>
          )}

          {product.packSize && (
            <div>
              <p className={styles.label}>Size</p>
              <p className={styles.pill}>{product.packSize}</p>
            </div>
          )}

          <div>
            <Link href={href(product.seo.path)} className={`${styles.button} ${styles.block}`}>
              View product details <Icon name="arrow" />
            </Link>
            <p className={styles.small}>Online ordering is not yet available.</p>
          </div>

          <ul className={styles.perks}>
            <li>
              <Icon name="truck" />
              {deliveryInfo.freeShipping}
            </li>
            <li>
              <Icon name="refresh" />
              Replacement or exchange within {deliveryInfo.replacementDays} days for incorrect, damaged or expired
              orders.
            </li>
          </ul>

          <div>
            {details.map(
              ({ title, text }) =>
                text && (
                  <details key={title} className={styles.accordion}>
                    <summary>{title}</summary>
                    <p>{text}</p>
                  </details>
                ),
            )}
            <details className={styles.accordion}>
              <summary>Delivery and returns</summary>
              <p>{deliveryInfo.times}</p>
              <p>{deliveryInfo.returns}</p>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Draft home page design. Not shown on production. */
export function HomeSections() {
  // Held products are never promoted.
  const available = productDrafts.filter((product) => !product.holdNotice);
  const prices = available.flatMap((product) => product.prices);
  const maxDiscount = Math.max(0, ...prices.map(discountPercent));
  const lowestPrice = prices.length > 0 ? Math.min(...prices.map((price) => price.offerPrice)) : null;
  const featured = available.find((product) => product.slug === FEATURED_SLUG);
  const spotlightProduct = available.find((product) => product.slug === spotlight.slug);
  const { name } = siteConfig;
  const { email, phone } = siteConfig.business;

  const stats: { icon: IconName; label: string; value: string }[] = [
    { icon: "shield", label: "Sold by the brand owner", value: "Official store" },
    ...(maxDiscount > 0 ? [{ icon: "tag" as const, label: "On regular prices", value: `Up to ${maxDiscount}% off` }] : []),
    { icon: "truck", label: "Free shipping above", value: formatCurrency(deliveryInfo.freeShippingFrom) },
    { icon: "refresh", label: "Replacement window", value: `${deliveryInfo.replacementDays} days` },
  ];

  return (
    <div className={`${styles.page} ${headingFont.variable} ${bodyFont.variable}`}>
      <div className={styles.announce}>
        <ul>
          <li>{deliveryInfo.freeShipping}</li>
          {maxDiscount > 0 && <li>Up to {maxDiscount}% off regular prices</li>}
          <li>Official {name} store</li>
        </ul>
      </div>

      <header className={styles.header}>
        <div className={`${styles.container} ${styles.headerRow}`}>
          <Link href="/" className={styles.wordmark}>
            {name}
          </Link>
          <nav aria-label="Page sections" className={styles.nav}>
            <ul>
              {navLinks.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <section className={styles.hero} aria-labelledby="home-title">
        <div className={`${styles.container} ${styles.heroGrid}`}>
          <div>
            <p className={styles.kicker}>
              <Icon name="shield" /> Official {name} store
            </p>
            <h1 id="home-title" className={styles.title}>
              Skin care and supplements <span>by {name}</span>
            </h1>
            <p className={styles.lead}>{heroLead}</p>
            <div className={styles.actions}>
              <a href="#home-products" className={styles.button}>
                Explore products <Icon name="arrow" />
              </a>
              {featured && (
                <a href="#home-featured" className={`${styles.button} ${styles.buttonOutline}`}>
                  Featured product
                </a>
              )}
            </div>
          </div>

          <div className={styles.collage}>
            <div className={`${styles.shot} ${styles.shotMain}`}>
              <Photo slug={HERO_SLUGS.main} sizes="(min-width: 900px) 320px, 55vw" eager />
            </div>
            <div className={`${styles.shot} ${styles.shotSide}`}>
              <Photo slug={HERO_SLUGS.side} sizes="(min-width: 900px) 260px, 45vw" />
            </div>
            {lowestPrice !== null && (
              <p className={styles.floatPrice}>
                From <strong>{formatCurrency(lowestPrice)}</strong>
              </p>
            )}
          </div>
        </div>
      </section>

      <div className={styles.container}>
        <ul className={styles.stats}>
          {stats.map(({ icon, label, value }) => (
            <li key={label}>
              <Icon name={icon} />
              <span>{label}</span>
              <strong>{value}</strong>
            </li>
          ))}
        </ul>
      </div>

      <section className={styles.section} aria-labelledby="home-products">
        <div className={styles.container}>
          <SectionHead
            id="home-products"
            eyebrow="The range"
            title="Our products"
            intro="Offer and regular prices in Pakistani rupees, with your saving."
          />
          <HomeProducts />
        </div>
      </section>

      {maxDiscount > 0 && (
        <section className={styles.offers} aria-labelledby="home-offers">
          <div className={styles.container}>
            <h2 id="home-offers" className={styles.hidden}>
              Offers
            </h2>
            <div className={styles.banners}>
              <div className={`${styles.banner} ${styles.bannerSale} ${motion.reveal}`}>
                <p className={styles.eyebrow}>Sale</p>
                <h3 className={styles.bigTitle}>
                  <small>Up to</small> {maxDiscount}% off
                </h3>
                <p>See the offer price on each product.</p>
                <a href="#home-products" className={styles.button}>
                  Shop the sale <Icon name="arrow" />
                </a>
              </div>
              <div className={`${styles.banner} ${styles.bannerDark} ${motion.reveal}`}>
                <Icon name="truck" className={styles.bannerIcon} />
                <p className={styles.eyebrow}>Delivery</p>
                <h3 className={styles.bannerTitle}>Free shipping</h3>
                <p>{deliveryInfo.freeShipping}</p>
                <a href="#home-products" className={`${styles.button} ${styles.buttonLight}`}>
                  Browse products
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {featured && <Featured product={featured} />}

      <section className={`${styles.section} ${styles.soft}`} aria-labelledby="home-about">
        <div className={`${styles.container} ${styles.about}`}>
          <div className={styles.aboutMedia}>
            <div className={styles.aboutColumn}>
              <div className={styles.aboutCard}>
                <Icon name="shield" />
                {phone ? (
                  <p>
                    Call us <a href={`tel:${phone}`}>{phone}</a>
                  </p>
                ) : (
                  <p>
                    Official store <strong>Sold by the brand owner</strong>
                  </p>
                )}
              </div>
              <div className={`${styles.aboutPhoto} ${styles.aboutTall}`}>
                <Photo slug={about.photos.tall} sizes="(min-width: 900px) 280px, 50vw" />
              </div>
            </div>
            <div className={styles.aboutColumn}>
              <div className={styles.aboutPhoto}>
                <Photo slug={about.photos.top} sizes="(min-width: 900px) 280px, 50vw" />
              </div>
              <div className={styles.aboutPhoto}>
                <Photo slug={about.photos.bottom} sizes="(min-width: 900px) 280px, 50vw" />
              </div>
            </div>
          </div>

          <div>
            <SectionHead id="home-about" eyebrow="Who we are" title={about.title} intro={about.intro} />
            <div className={styles.aboutBody}>
              <ul className={styles.aboutFeatures}>
                {about.features.map(({ icon, title, text }) => (
                  <li key={title}>
                    <span className={styles.benefitIcon}>
                      <Icon name={icon} />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className={styles.aboutStat}>
                <strong>{available.length}</strong> products in the range
              </p>
            </div>
            <a href="#home-products" className={styles.button}>
              Shop the range <Icon name="arrow" />
            </a>
          </div>
        </div>
      </section>

      {spotlightProduct && (
        <section className={styles.section} aria-labelledby="home-benefits">
          <div className={styles.container}>
            <SectionHead
              id="home-benefits"
              eyebrow={spotlightProduct.name}
              title={spotlight.title}
              intro={spotlight.intro}
              center
            />
            <div className={styles.benefits}>
              <div className={styles.benefitMedia}>
                <Photo slug={spotlightProduct.slug} sizes="(min-width: 1000px) 560px, 100vw" />
              </div>
              {spotlight.benefits.map(({ icon, title, text }) => (
                <div key={title} className={`${styles.benefitCard} ${motion.reveal}`}>
                  <span className={styles.benefitIcon}>
                    <Icon name={icon} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
            <p className={styles.benefitLink}>
              <Link href={href(spotlightProduct.seo.path)} className={styles.arrowLink}>
                View {spotlightProduct.name} <Icon name="arrow" />
              </Link>
            </p>
          </div>
        </section>
      )}

      <section className={`${styles.section} ${styles.soft}`} aria-labelledby="home-ingredients">
        <div className={styles.container}>
          <SectionHead
            id="home-ingredients"
            eyebrow="What's inside"
            title="Key ingredients"
            intro="As listed by the supplier. Check each pack for the complete ingredient list."
          />
          <ul className={styles.ranges}>
            {productRanges.map((range) => {
              const pages = available.filter((product) => range.slugs.includes(product.slug));
              const imageSlug = range.slugs.find((slug) => productImages[slug]);
              if (pages.length === 0) return null;
              return (
                <li key={range.name} className={`${styles.range} ${motion.reveal}`}>
                  {imageSlug && (
                    <div className={styles.rangeMedia}>
                      <Photo slug={imageSlug} sizes="(min-width: 900px) 380px, 100vw" />
                    </div>
                  )}
                  <div className={styles.rangeBody}>
                    <p className={styles.tag}>{range.name}</p>
                    <h3>{range.type}</h3>
                    <ul className={styles.chips}>
                      {range.ingredients.map((ingredient) => (
                        <li key={ingredient}>{ingredient}</li>
                      ))}
                    </ul>
                    {range.note && <p className={styles.note}>{range.note}</p>}
                    <p className={styles.rangeLinks}>
                      {pages.map((page) => (
                        <Link key={page.slug} href={href(page.seo.path)} className={styles.arrowLink}>
                          {pages.length > 1 ? `View ${page.name.replace(range.name, "").trim()}` : "View product"}
                          <span className={styles.hidden}>: {page.name}</span>
                          <Icon name="arrow" />
                        </Link>
                      ))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="home-why">
        <div className={styles.container}>
          <SectionHead id="home-why" eyebrow={`Why ${name}`} title="Why choose us" center />
          <ul className={styles.reasons}>
            {reasons.map(({ icon, title, text }) => (
              <li key={title} className={`${styles.reason} ${motion.reveal}`}>
                <span className={styles.iconBubble}>
                  <Icon name={icon} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${styles.section} ${styles.soft}`} aria-labelledby="home-process">
        <div className={`${styles.container} ${styles.process}`}>
          <div>
            <SectionHead id="home-process" eyebrow="How it works" title={howItWorks.title} intro={howItWorks.intro} />
            <div className={styles.processPhotos}>
              {howItWorks.photos.map((slug) => (
                <div key={slug} className={styles.processPhoto}>
                  <Photo slug={slug} sizes="(min-width: 900px) 220px, 33vw" />
                </div>
              ))}
            </div>
          </div>
          <ol className={styles.steps}>
            {steps.map(({ title, text }) => (
              <li key={title} className={`${styles.step} ${motion.reveal}`}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.official} aria-labelledby="home-official">
        <div className={`${styles.container} ${styles.officialGrid}`}>
          <div>
            <span className={styles.seal}>
              <Icon name="shield" />
            </span>
            <p className={styles.eyebrow}>Authentic {name}</p>
            <h2 id="home-official" className={styles.heading}>
              The official store, run by the brand owner
            </h2>
            <p className={styles.officialText}>
              This store is run by the owner of the {name} brand. Prices are shown in Pakistani rupees, with
              ingredients and precautions on each product page.
            </p>
          </div>
          <div className={`${styles.checkCard} ${motion.reveal}`}>
            <h3>Check every pack</h3>
            <ul className={styles.checklist}>
              {authenticityChecks.map((check) => (
                <li key={check}>
                  <Icon name="check" />
                  {check}
                </li>
              ))}
            </ul>
            <p className={styles.checkNote}>
              Report incorrect, damaged or expired orders within {deliveryInfo.replacementDays} days for a replacement
              or exchange.
            </p>
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className={styles.section} aria-labelledby="home-testimonials">
          <div className={styles.container}>
            <SectionHead id="home-testimonials" eyebrow="Reviews" title="What customers say" center />
            <ul className={styles.quotes}>
              {testimonials.map(({ name: author, quote }) => (
                <li key={`${author}-${quote}`} className={`${styles.quote} ${motion.reveal}`}>
                  <blockquote>{quote}</blockquote>
                  <p>{author}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className={styles.section} aria-labelledby="home-faq">
        <div className={`${styles.container} ${styles.faqGrid}`}>
          <div>
            <SectionHead id="home-faq" eyebrow="FAQ" title="Questions, answered" />
            <p className={styles.muted}>
              Can&apos;t find your answer? <a href="#home-contact">Contact us</a>.
            </p>
          </div>
          <div>
            {faqs.map(({ question, answer }) => (
              <details key={question} className={styles.faqItem}>
                <summary>
                  <h3>{question}</h3>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.soft}`} aria-labelledby="home-contact">
        <div className={styles.container}>
          <div className={styles.contact}>
            <div className={styles.contactAside}>
              <p className={styles.eyebrow}>Get in touch</p>
              <h2 id="home-contact" className={styles.heading}>
                Contact us
              </h2>
              <p>Questions about a product or delivery? Send us a message.</p>
              {email && (
                <p>
                  Email: <a href={`mailto:${email}`}>{email}</a>
                </p>
              )}
              {phone && (
                <p>
                  Phone: <a href={`tel:${phone}`}>{phone}</a>
                </p>
              )}
              <p id="contact-status" className={styles.status}>
                This form is not connected yet, so messages cannot be sent.
              </p>
            </div>
            <form className={styles.form} aria-describedby="contact-status">
              <fieldset disabled className={styles.fields}>
                <legend className={styles.hidden}>Your message</legend>
                <label>
                  Name
                  <input name="name" autoComplete="name" maxLength={100} required />
                </label>
                <label>
                  Email
                  <input name="email" type="email" autoComplete="email" maxLength={254} required />
                </label>
                <label className={styles.wide}>
                  Message
                  <textarea name="message" rows={5} maxLength={2000} required />
                </label>
                <button type="submit" className={styles.button}>
                  Send message
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </section>

      <HomeFooter products={available} sections={navLinks} />
    </div>
  );
}
