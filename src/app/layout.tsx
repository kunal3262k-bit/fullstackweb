import type { Metadata } from 'next';
import '@aws-amplify/ui-react/styles.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Amplify Cloud Tasks — Fullstack AWS App',
  description:
    'Fullstack Next.js + AWS Amplify Gen 2 app with Amazon Cognito Auth and DynamoDB via AppSync.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
