export type PageType =
  | "home" | "product" | "category" | "subcategory"
  | "blog" | "informational" | "landing" | "paginated" | "utility";

export interface OgImage { path: string; width: number; height: number; alt: string }

export interface PageSeo {
  /** Root-relative path, including meaningful query parameters such as ?page=2. */
  path: string;
  type: PageType;
  title: string;
  description: string;
  /** Only for intentional duplicates (sorted or filtered views). */
  canonicalPath?: string;
  noindex?: boolean;
  image?: OgImage;
  publishedTime?: string;
  modifiedTime?: string;
  /** Documented reason for not meeting the editorial length targets. */
  lengthException?: string;
}
