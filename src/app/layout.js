import {
  Big_Shoulders,
  Saira_Stencil,
  Doto,
  Schibsted_Grotesk,
} from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-big-shoulders",
  display: "swap",
});

const sairaStencil = Saira_Stencil({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-saira-stencil",
  display: "swap",
});

const doto = Doto({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-doto",
  display: "swap",
});

const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata = {
  title: "Crystal People · Reefer Yard",
  description: "Operations console for monthly performance check-ins at Crystal Group.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${bigShoulders.variable} ${sairaStencil.variable} ${doto.variable} ${schibstedGrotesk.variable}`}
    >
      <body className="min-h-dvh bg-frost-paper font-sans text-steel-ink antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            className:
              "!rounded-[2px] !border-2 !border-steel-ink !bg-steel-ink !text-frost-paper !font-sans !shadow-[3px_3px_0px_#b3392b]",
          }}
        />
      </body>
    </html>
  );
}
