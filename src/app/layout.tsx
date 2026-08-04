import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "SpaConnect - Reserva de Belleza y Bienestar",
  description: "Descubre, compara y reserva citas online en los mejores spas, peluquerías y centros de belleza de Samborondón y Guayaquil.",
  keywords: ["spa", "belleza", "uñas", "masajes", "peluquería", "reservas", "samborondon", "guayaquil"],
};

export const viewport: Viewport = {
  themeColor: "#FADADD",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${outfit.variable} ${inter.variable} antialiased h-full`}
    >
      <body className="bg-muted min-h-full font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
