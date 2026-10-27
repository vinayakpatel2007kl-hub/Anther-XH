import type { Metadata } from 'next';
import './globals.css';
import { FloatingChatWidget } from '@/components/chat/floating-chat-widget';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: {
    default: 'AntherXH — Polar Science Knowledge Portal | NCPOR Demo',
    template: '%s | AntherXH Polar Science',
  },
  description:
    'Integrated Polar Science Outreach, Knowledge Repository and Media Dissemination Portal for National Centre for Polar and Ocean Research (NCPOR), Ministry of Earth Sciences, Government of India (Prototype for Smart India Hackathon 2026).',
  keywords: [
    'polar science',
    'Antarctica',
    'Arctic',
    'Himalayas',
    'ice core stratigraphy',
    'NCPOR',
    'MoES',
    'Bharati',
    'Maitri',
    'Himadri',
    'Smart India Hackathon',
  ],
  authors: [{ name: 'AntherXH Team — SIH 2026' }],
  openGraph: {
    title: 'AntherXH — Polar Science Knowledge Portal',
    description:
      'Explore cryospheric datasets, ice core stratigraphy, and interactive polar research simulations.',
    url: '/',
    siteName: 'AntherXH Polar Portal',
    images: [
      {
        url: '/images/hero-expedition.jpg',
        width: 1200,
        height: 630,
        alt: 'Indian Antarctic Scientific Expedition Fieldwork',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AntherXH — Polar Science Knowledge Portal',
    description:
      'Grounded polar science datasets, ice core stratigraphy, and interactive RAG assistant.',
    images: ['/images/hero-expedition.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background font-body-md text-body-md text-on-surface antialiased min-h-screen flex flex-col">
        {children}
        <FloatingChatWidget />
      </body>
    </html>
  );
}
