import Link, { type LinkProps } from "next/link";
import { Icon } from "@/components/Icon";
import { siteConfig } from "@/config/site";
import type { ProductDraft } from "@/lib/drafts/products";
import styles from "./HomeFooter.module.css";

interface Props {
  products: readonly ProductDraft[];
  sections: readonly { id: string; label: string }[];
}

/** Contact details and social links appear only once the owner adds them to config/site.ts. */
export function HomeFooter({ products, sections }: Props) {
  const { name, country } = siteConfig;
  const { email, phone, address, socialLinks } = siteConfig.business;

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.columns}>
          <div>
            <h2 className={styles.title}>About {name}</h2>
            <p>
              The official {name} store, run by the brand owner. Face wash, body milk and tablets with prices in
              Pakistani rupees.
            </p>
            <a href="#home-products" className={styles.cta}>
              Shop the range <Icon name="arrow" />
            </a>
          </div>

          <nav aria-labelledby="footer-explore">
            <h2 id="footer-explore" className={styles.title}>
              Explore
            </h2>
            <ul>
              {sections.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-products">
            <h2 id="footer-products" className={styles.title}>
              Products
            </h2>
            <ul>
              {products.map((product) => (
                <li key={product.slug}>
                  <Link href={product.seo.path as LinkProps<string>["href"]}>{product.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={styles.title}>Customer care</h2>
            <ul>
              <li>
                <a href="#home-faq">Delivery and returns</a>
              </li>
              <li>
                <a href="#home-contact">Contact us</a>
              </li>
              {phone && (
                <li>
                  <a href={`tel:${phone}`}>{phone}</a>
                </li>
              )}
              {email && (
                <li>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
            </ul>
            {address && (
              <address>
                {address.streetAddress}, {address.addressLocality}
              </address>
            )}
          </div>
        </div>

        <div className={styles.panel}>
          <p className={styles.wordmark}>{name}</p>
          {socialLinks.length > 0 && (
            <ul className={styles.social}>
              {socialLinks.map((url) => (
                <li key={url}>
                  <a href={url} rel="noopener noreferrer">
                    {new URL(url).hostname.replace(/^www\./, "")}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <form className={styles.newsletter} aria-describedby="newsletter-status">
            <fieldset disabled>
              <legend>Subscribe to our newsletter</legend>
              <div>
                <label className={styles.hidden} htmlFor="newsletter-email">
                  Email address
                </label>
                <input id="newsletter-email" name="email" type="email" placeholder="Enter your email" required />
                <button type="submit">
                  <span className={styles.hidden}>Subscribe</span>
                  <Icon name="arrow" />
                </button>
              </div>
            </fieldset>
            <p id="newsletter-status">Sign-up is not available yet.</p>
          </form>
        </div>
      </div>

      <p className={styles.giant} aria-hidden="true">
        {name}
      </p>
      <p className={styles.legal}>
        © {name} · {country.name}
      </p>
    </footer>
  );
}
