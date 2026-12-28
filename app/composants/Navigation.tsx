

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navigation() {
  const chemin = usePathname();

  let pageActuelle = "";

  if (chemin === "/") {
    pageActuelle = "accueil";
  } else if (chemin.startsWith("/services")) {
    pageActuelle = "annonces";
  } else if (chemin.startsWith("/mon-espace/messages")) {
    pageActuelle = "messages";
  } else if (chemin.startsWith("/mon-espace")) {
    pageActuelle = "espace";
  }

  const liens = [
    { nom: "Accueil", url: "/", page: "accueil" },
    { nom: "Annonces", url: "/services", page: "annonces" },
    { nom: "Messages", url: "/mon-espace/messages", page: "messages" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">

        {/* LOGO */}
        <Link href="/" className="text-3xl font-black text-[#173B32]">
          KOLI<span className="text-[#75B992]">.</span>
        </Link>

        {/* NAVIGATION À DROITE */}
        <nav className="flex items-center gap-5">

          {liens
            .filter((lien) => lien.page !== pageActuelle)
            .map((lien) => (
              <Link
                key={lien.page}
                href={lien.url}
                className="text-sm font-semibold text-gray-600 transition hover:text-[#173B32]"
              >
                {lien.nom}
              </Link>
            ))}

          {/* BOUTON MON ESPACE */}
          {pageActuelle !== "espace" && (
            <Link
              href="/mon-espace"
              className="group flex items-center gap-2 rounded-full bg-[#A7E5BF] px-5 py-3 text-sm font-bold text-[#173B32] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8ED6AA] hover:shadow-md"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-200 group-hover:scale-110"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
              </svg>

              <span>Mon espace</span>
            </Link>
          )}

        </nav>

      </div>
    </header>
  );
}
