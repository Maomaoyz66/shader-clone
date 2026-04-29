import type { Metadata, Viewport } from "next";
import { STIX_Two_Text } from "next/font/google";
import "./globals.css";

const stixTwo = STIX_Two_Text({
  variable: "--font-stix",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shader Development Studio",
  description:
    "Empowering Your Business with Next-Generation Interactive 3D and AI Solutions. Based in Sweden and Working with Brands and Agencies Worldwide.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={stixTwo.variable}>
      <body className="bg-black text-foreground font-stix antialiased overflow-hidden overscroll-none select-none">
        {children}
      </body>
    </html>
  );
}
