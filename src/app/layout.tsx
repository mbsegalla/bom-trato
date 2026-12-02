import './globals.css';

import type { Metadata } from 'next';
import { Geist_Mono, Montserrat } from 'next/font/google';

import { AppToaster } from '@/components/appToaster';
import { siteConfig } from '@/config/site.config';
import { legalIdentity } from '@/modules/legal/data/legal.data';
import { publicRobots } from '@/modules/marketing/helpers/publicSeo.helper';
import { ThemeProvider } from '@/modules/theme/components/themeProvider';
import { ThemeScript } from '@/modules/theme/components/themeScript';

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: siteConfig.url,
  applicationName: siteConfig.name,
  title: {
    default: 'Bom Trato | Gestão para prestadores de serviços',
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  robots: publicRobots(legalIdentity.isPreview),
  verification: googleSiteVerification
    ? {
        google: googleSiteVerification,
      }
    : undefined,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${montserrat.variable} ${geistMono.variable}`}>
      <body>
        <ThemeScript />
        <ThemeProvider>
          {children}
          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
