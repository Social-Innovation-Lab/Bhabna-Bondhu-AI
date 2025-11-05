import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bhabna Bondhu - Education Chat Tool",
  description: "Chat with classic thinkers and learn interactively",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
