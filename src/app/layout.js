import {
  Bricolage_Grotesque,
  Instrument_Sans,
  Saira_Stencil,
} from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument",
  display: "swap",
});

const sairaStencil = Saira_Stencil({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-saira-stencil",
  display: "swap",
});

const description =
  "Monthly performance check-ins for Crystal Group's cold-chain team: score three things, write one honest note, get a grounded second read from AI.";

export const metadata = {
  metadataBase: new URL("https://crystalpeople-lite.vercel.app"),
  title: "Crystal People · Cold-Chain Check-ins",
  description,
  applicationName: "Crystal People (Lite)",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Crystal People (Lite)",
    title: "Crystal People · Cold-Chain Check-ins",
    description,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crystal People · Cold-Chain Check-ins",
    description,
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${sairaStencil.variable}`}
    >
      <body className="min-h-dvh bg-frost font-sans text-ink antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            className: "crystal-toast",
          }}
        />
      </body>
    </html>
  );
}
