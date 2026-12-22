import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GYMFLOW — Your Gym. Your Schedule. Your Progress.",
    template: "%s · GYMFLOW",
  },
  description:
    "GYMFLOW is a multi-tenant gym management and class booking platform built for Kenyan gyms. Manage members, trainers, membership plans, sessions and M-Pesa payments in one place.",
  applicationName: "GYMFLOW",
  keywords: [
    "gym management software Kenya",
    "gym booking system",
    "M-Pesa gym payments",
    "fitness SaaS Nairobi",
  ],
  openGraph: {
    title: "GYMFLOW — Your Gym. Your Schedule. Your Progress.",
    description:
      "Membership plans, class booking, trainer schedules and M-Pesa payments for Kenyan gyms.",
    type: "website",
    locale: "en_KE",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-fg">{children}</body>
    </html>
  );
}
