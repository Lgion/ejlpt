import { Noto_Sans_JP } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs';
import JlptDataProvider from './providers/JlptDataProvider';
import TranslationProvider from './components/TranslationProvider';
import LanguageProvider from './components/LanguageProvider';
import { ToastProvider } from './components/Toast';
import Navigation from './components/Navigation';
import "../assets/scss/index.scss";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  display: 'swap',
});

export const metadata = {
  title: "EJLPT - Japanese Language Proficiency Test Simulator",
  description: "Practice JLPT exams for all levels (N5-N1) with AI-generated exercises, progress tracking, and comprehensive solutions.",
  keywords: "JLPT, Japanese Language Proficiency Test, N5, N4, N3, N2, N1, Japanese study, language learning, exam preparation",
  authors: [{ name: "EJLPT Team" }],
  openGraph: {
    title: "EJLPT - JLPT Simulator",
    description: "Master the JLPT with our comprehensive simulation platform",
    type: "website",
    locale: "en_US",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" className={notoSansJP.variable}>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="theme-color" content="#2563eb" />
        </head>
        <body>
          <LanguageProvider>
            <ToastProvider>
              <JlptDataProvider>
                <TranslationProvider>
                  <div className="app">
                    <Navigation />
                    <main className="app__main" role="main">
                      {children}
                    </main>
                  </div>
                </TranslationProvider>
              </JlptDataProvider>
            </ToastProvider>
          </LanguageProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
