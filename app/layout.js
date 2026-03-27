import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: "RailSathi — Indian Railway Tracker",
  description: "Real-time Indian Railway information — train search, live tracking, station board",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3b5bdb",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`h-full ${inter.variable}`}>
      <body className="min-h-full antialiased bg-[#f0f4f8]" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
