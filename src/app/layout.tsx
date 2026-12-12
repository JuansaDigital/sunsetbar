import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Outfit, Bebas_Neue, Pacifico } from "next/font/google";
import { PwaInstall } from "@/components/PwaInstall";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pacifico",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://sunsetbar.cloud";

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Sunset Bar",
  appleWebApp: {
    capable: true,
    title: "Sunset Bar",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: [{ url: "/icons/icon-192.png", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  title: "Sunset Bar Santa Marta | Cerveza, Música, Eventos y Beer Challenge",
  description:
    "Buena música, tardes con amigos y noches inolvidables en Sunset Bar Santa Marta (Calle 44, Urb. Tayrona, Tamaca). Cerveza helada, eventos en vivo y Beer Challenge.",
  keywords: [
    "Sunset Bar Santa Marta",
    "Sunset Bar",
    "bar en Santa Marta",
    "cerveza en Santa Marta",
    "Beer Challenge Santa Marta",
    "bar Calle 44 Santa Marta",
    "Urbanización Tayrona Santa Marta",
    "Tamaca Santa Marta",
    "Barrio El Líbano Santa Marta",
    "eventos en Santa Marta",
    "tardes con amigos Santa Marta",
  ],
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: SITE_URL,
    siteName: "Sunset Bar Santa Marta",
    title: "Sunset Bar Santa Marta | Cerveza, Música, Eventos y Beer Challenge",
    description:
      "Buena música, tardes con amigos y noches inolvidables en Calle 44, Urb. Tayrona, Tamaca (cerca al Barrio del Líbano). WhatsApp 318 911 3209.",
    images: [
      {
        url: "/images/og-sunset-bar.jpg",
        width: 1200,
        height: 630,
        alt: "Sunset Bar Santa Marta — Buena música, tardes con amigos y noches inolvidables",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sunset Bar Santa Marta | Cerveza, Música y Beer Challenge",
    description:
      "Buena música, tardes con amigos y noches inolvidables en Calle 44, Urb. Tayrona, Tamaca, Santa Marta.",
    images: ["/images/og-sunset-bar.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${outfit.variable} ${bebas.variable} ${pacifico.variable}`}
    >
      <body className="font-sans antialiased bg-[#09090b] text-zinc-100 selection:bg-orange-500/30 selection:text-amber-200">
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1350628087137541');
fbq('track', 'PageView');`}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1350628087137541&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {children}
        <PwaInstall />
      </body>
    </html>
  );
}
