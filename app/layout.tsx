
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KOLI | Un coup de main, près de chez vous",
  description:
    "Trouvez facilement une personne de confiance pour vos services du quotidien avec KOLI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

