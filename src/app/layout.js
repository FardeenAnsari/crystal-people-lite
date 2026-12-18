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

export const metadata = {
  title: "Crystal People · Cold-Chain Check-ins",
  description: "Monthly performance check-ins for Crystal Group operations teams.",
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
            className:
              "!rounded-[10px] !border !border-line !bg-tile !text-ink !font-sans !shadow-[0_4px_12px_rgba(20,32,42,0.08)]",
          }}
        />
      </body>
    </html>
  );
}
