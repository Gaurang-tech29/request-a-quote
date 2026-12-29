import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Request a Quote | GetMyServ',
  description:
    'Submit B2B corporate service requests in AED and browse active quotes across all seven UAE emirates.',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[#F6F8FB] font-sans text-[#172033] antialiased">
        {children}
      </body>
    </html>
  );
}
