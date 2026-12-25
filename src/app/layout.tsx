import { Suspense } from "react";
import type { Metadata, Viewport } from "next";

import { siteConfig } from "@/config/site";
import { AuthProvider } from "@/features/auth/auth-provider";
import { PageAnalytics } from "@/features/page-analytics";
import { manrope, sourceSerif } from "@/lib/fonts";
import { cn } from "@/lib/utils";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(manrope.variable, sourceSerif.variable)}>
      <body>
        <Suspense fallback={null}>
          <PageAnalytics />
        </Suspense>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
