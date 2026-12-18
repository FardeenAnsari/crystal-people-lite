import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "Crystal People",
  description: "Monthly performance check-ins for cold-chain operations teams.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            className: "!rounded-lg !border !border-border !bg-card !text-foreground !shadow-card",
          }}
        />
      </body>
    </html>
  );
}
