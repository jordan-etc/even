export interface Testimonial {
  name: string;
  quote: string;
}

/** Only genuine customer feedback with permission to publish. The section stays hidden while empty. */
export const testimonials: readonly Testimonial[] = [];
