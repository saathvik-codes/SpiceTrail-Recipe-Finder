import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { AppLoader } from "@/components/AppLoader";
import { SiteChrome } from "@/components/SiteChrome";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "SpiceTrail — Recipes across borders", template: "%s | SpiceTrail" },
  description: "Discover recipes by dish, cuisine, category, and ingredient. Save the ones worth cooking again.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("spicetrail-theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.dataset.reduceMotion=localStorage.getItem("spicetrail-reduce-motion")==="true"?"true":"false"}catch(e){}})();`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <AppLoader />
          <SiteChrome>{children}</SiteChrome>
        </AuthProvider>
      </body>
    </html>
  );
}
