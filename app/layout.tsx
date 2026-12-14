import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, EB_Garamond, Pinyon_Script, Jost } from "next/font/google";
import { getContent } from "@/lib/content";
import { shareMeta, siteUrl } from "@/lib/seo";
import { themeCss } from "@/lib/theme";
import "./globals.css";
import "./styles/sections.css";
import "./styles/rsvp.css";
import "./styles/extras.css";
import "./styles/envelope.css";
import "./styles/decor.css";

// Minimalist type: Cormorant Garamond for names and titles, EB Garamond for reading, Jost for the small spaced capitals.
const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-display" });
const body = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-body" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script" });
const label = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-label" });

export async function generateMetadata(): Promise<Metadata> {
  const w = await getContent();
  const couple = `${w.groom} & ${w.bride}`;
  return {
    metadataBase: new URL(siteUrl),
    applicationName: couple,
    keywords: [...new Set([couple, `${w.groom} and ${w.bride}`, `${w.bride} and ${w.groom}`, `${w.groomFull} and ${w.brideFull}`, `${w.groom} and ${w.bride} wedding`, `${w.groom} and ${w.bride} wedding invitation`, "wedding", "wedding invitation", "RSVP", w.dateLabel, w.ceremony.name, w.reception.name, w.hashtag].filter(Boolean))],
    authors: [{ name: couple }],
    creator: couple,
    category: "wedding",
    appleWebApp: { capable: true, title: couple, statusBarStyle: "default" },
    formatDetection: { telephone: false, email: false, address: false },
    ...shareMeta(w),
  };
}

export const viewport: Viewport = { themeColor: "#faf7f0", colorScheme: "light", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // fonts & colours chosen in the dashboard (validated in lib/theme.ts)
  const theme = themeCss((await getContent()).theme);
  // the dashboard keeps the original fonts, whatever the site uses
  const css = theme && `${theme}html:root:has(.db){--font-display:${display.style.fontFamily};--font-body:${body.style.fontFamily};--font-script:${script.style.fontFamily}}`;
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${script.variable} ${label.variable}`}>
      {css && <head><style id="wedding-theme" dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body>{children}</body>
    </html>
  );
}
