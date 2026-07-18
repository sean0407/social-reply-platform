import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Social Reply Platform",
  description: "Connect your social accounts, manage posts, auto-reply across platforms",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
