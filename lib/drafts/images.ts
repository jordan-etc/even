import type { StaticImageData } from "next/image";
import faceWash from "@/assets/products/eventone-4-face-wash.webp";
import bodyMilk from "@/assets/products/eventone-c-body-milk.webp";
import cream from "@/assets/products/eventone-c-cream.webp";
import tablets from "@/assets/products/eventone-c-tablets-1000mg.webp";

export const productImages: Record<string, { src: StaticImageData; alt: string }> = {
  "even-tone-c-cream-price-in-pakistan": { src: cream, alt: "Eventone-C Cream tube beside its carton" },
  "eventone-4-face-wash": { src: faceWash, alt: "Eventone 4 Lightening Face Wash bottle beside its carton" },
  "eventone-c-body-milk": { src: bodyMilk, alt: "Eventone-C Body Milk tube beside its red and white carton" },
  "eventone-c-tablets-1000mg": { src: tablets, alt: "Eventone-C 1gm tablets, carton of 10" },
};
