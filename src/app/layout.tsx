import type { Metadata, Viewport } from "next";
import { Great_Vibes, Playfair_Display, Poppins } from "next/font/google";
import { RomanticAudioPlayer } from "@/components/public/RomanticAudioPlayer";
import "./globals.css";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WEDDING ELEGANCE — Deux cœurs, une histoire, une éternité.",
  description:
    "Plateforme officielle de gestion, d'organisation et de célébration du mariage : Mariage civil, Mariage religieux et Soirée Black Elegance.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#420D1C",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${greatVibes.variable} ${playfair.variable} ${poppins.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased selection:bg-[#8E303D] selection:text-white">
        {children}
        <RomanticAudioPlayer />
      </body>
    </html>
  );
}
