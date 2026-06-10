import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from '@/components/theme-provider';
import { Inter, Space_Grotesk } from "next/font/google";
import 'katex/dist/katex.min.css';

export const metadata: Metadata = {
  title: 'ZeroLM — AI That Goes Beyond the General Model',
  description: 'ZeroLM is a chat-style AI agent powered by specialized deep learning models. Get deeper, more precise answers than any general-purpose AI can deliver — across any domain.',
  keywords: 'specialized AI agent, deep learning tools, AI beyond ChatGPT, domain-specific AI, AI precision, multi-model AI agent, conversational AI, ZeroLM',
  openGraph: {
    title: 'ZeroLM — AI that actually knows what it\'s doing',
    description: 'A chat-style AI agent powered by specialized deep learning models. More precise, more grounded, and more capable than general-purpose AI for the tasks that actually matter.',
  },
};

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-body antialiased bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
