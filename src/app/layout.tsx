import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import QueryProvider from "@/lib/providers/query-provider";
import { AuthProvider } from "@/lib/context/auth.context";
import { Toaster } from "@/components/ui/sonner";
import localfont from "next/font/local";
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const Gilroy = localfont({
  src: '../font/Gilroy-Regular.ttf',
  variable: '--font-gilroy',
});

const SFUProReg = localfont({
  src: '../font/SF-Pro-Display-Regular.otf',
  variable: '--font-sfu-pro-regular',
});

export const metadata: Metadata = {
  title: "SAPMS",
  description: "Student Academic Performance Monitoring System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${Gilroy.variable} ${SFUProReg.variable} antialiased`}
      >
        <ThemeProvider
         attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
            >
          <QueryProvider>
          <Toaster richColors/>
        {children}
       
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
