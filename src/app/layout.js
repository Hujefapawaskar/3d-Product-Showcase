import { DM_Mono, Mona_Sans } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-mona", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm", display: "swap" });

// Where links to the pictures shown in previews lead. Vercel names its own address by itself
const { NEXT_PUBLIC_SITE_URL, VERCEL_PROJECT_PRODUCTION_URL: host } = process.env;
const address = NEXT_PUBLIC_SITE_URL ?? (host ? `https://${host}` : "http://localhost:3000");

export const metadata = {
  metadataBase: new URL(address),
  title: { default: "Pulpa · Sparkling juice in six flavours", template: "%s · Pulpa" },
  description: "Six fruits, one loud fizz. Turn the wheel, take a can apart, push the juice around and fill your own six.",
  openGraph: { type: "website", siteName: "Pulpa", images: ["/preview.jpg"] },
};

export const viewport = { themeColor: "#fff1cf", viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${mona.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
