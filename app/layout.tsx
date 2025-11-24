import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Digital Marketing Search",
  description: "Search for digital marketing agencies by location and keyword",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className="bg-background">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
