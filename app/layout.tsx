import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'News Scraper - Real-time News Aggregator',
  description: 'Aggregate news from multiple sources including Hacker News, TechCrunch, Reddit, and BBC News',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <style>{`
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          }
        `}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
