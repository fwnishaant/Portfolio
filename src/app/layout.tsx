import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { site } from "@/content/site";
import { serializeJsonLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/siteUrl";

const display = Space_Grotesk({
  variable: "--nf-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const body = Inter({
  variable: "--nf-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const mono = JetBrains_Mono({
  variable: "--nf-mono",
  subsets: ["latin"],
  weight: ["400"],
});

const title = `${site.person.name} — AI Engineer`;
const description = `${site.person.headline} ${site.person.summary} ${site.person.availability}.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: site.person.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.person.name,
  jobTitle: "AI Engineer",
  description: site.person.summary,
  email: `mailto:${site.person.email}`,
  url: SITE_URL,
  address: { "@type": "PostalAddress", addressLocality: "Vadodara", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Parul University" },
  sameAs: [site.person.github, site.person.linkedin],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(personSchema) }}
        />
        {children}
      </body>
    </html>
  );
}
