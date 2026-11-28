import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: `Page not found | ${siteConfig.name}` };

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link href="/">Return to the homepage</Link>
    </>
  );
}
