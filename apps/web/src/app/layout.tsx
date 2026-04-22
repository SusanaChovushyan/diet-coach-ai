import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diet & Habit Coach",
  description: "A simple Diet & Habit Coach app",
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
