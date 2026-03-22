import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sticky Board — Collaborative Brainstorming',
  description:
    'A collaborative sticky notes board for teams to organize ideas and make decisions together.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-50 font-sans text-gray-900 antialiased">{children}</body>
    </html>
  );
}
