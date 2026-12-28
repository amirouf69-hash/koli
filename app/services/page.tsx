
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navigation from "@/app/composants/Navigation";
import { supabase } from "@/lib/supabase";

type Annonce = {
  id: string;
  titre: string;
  categorie: string;
  description: string;
  prix: number;
  ville: string;
  created_at: string;
};

const categories = [
  "Toutes les catégories",
  "Ménage",
  "Jardinage",
  "Déménagement",
  "Bricolage",
  "Soutien scolaire",
  "Informatique",
  "Garde d'enfants",
  "Animaux",
  "Livraison",
  "Autre",
];

export default function ServicesPage() {
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("Toutes les catégories");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function chargerAnnonces() {
      const { data, error } = await supabase
        .from("annonces")
        .select("id, titre, categorie, description, prix, ville, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        setErreur("Impossible de charger les services.");
      } else {
        setAnnonces((data ?? []) as Annonce[]);
      }

      setChargement(false);
    }

    chargerAnnonces();
  }, []);

  const annoncesFiltrees = useMemo(() => {
    return annonces.filter((annonce) => {
      const texte = recherche.toLowerCase().trim();

      const correspondRecherche =
        annonce.titre.toLowerCase().includes(texte) ||
        annonce.description.toLowerCase().includes(texte) ||
        annonce.ville.toLowerCase().includes(texte) ||
        annonce.categorie.toLowerCase().includes(texte);

      const correspondCategorie =
        categorie === "Toutes les catégories" ||
        annonce.categorie === categorie;

      return correspondRecherche && correspondCategorie;
    });
  }, [annonces, recherche, categorie]);

  return (
    <main className="min-h-screen bg-[#F4F7F5]">

      {/* NAVIGATION COMMUNE */}
      <Navigation />

      {/* GRANDE SECTION */}
      <section className="bg-[#173B32] px-5 py-16 text-white md:py-24">
        <div className="mx-auto max-w-7xl">

          <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-[#A7E5BF]">
            Les services près de chez vous
          </p>

          <h1 className="max-w-3xl text-4xl font-black leading-tight md:text-6xl">
            Trouvez la bonne personne pour vous aider.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-gray-300">
            Découvrez les services proposés par les particuliers près de chez vous.
            Simplement, rapidement et localement.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
              🤝 Entre particuliers
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
              📍 Services locaux
            </span>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
              💚 Simple et pratique
            </span>
          </div>

        </div>
      </section>

      {/* CATALOGUE */}
      <section className="px-5 py-12">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">

            <div>
              <p className="font-bold uppercase tracking-widest text-[#4C9877]">
                Catalogue KOLI
              </p>

              <h2 className="mt-2 text-3xl font-black text-[#173B32]">
                Tous les services
              </h2>

              <p className="mt-2 text-gray-500">
                Trouvez le service qui correspond à vos besoins.
              </p>
            </div>

            <Link
              href="/mon-espace/annonces/nouvelle"
              className="rounded-full bg-[#A7E5BF] px-6 py-3 text-center font-bold text-[#173B32] transition hover:bg-[#8ED6AA]"
            >
              + Proposer un service
            </Link>

          </div>

          {/* RECHERCHE ET CATÉGORIE */}
          <div className="mb-8 grid gap-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Rechercher
              </label>

              <input
                type="text"
                placeholder="Un service, une ville..."
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#F8FAF9] p-4 text-gray-900 outline-none transition focus:border-[#4C9877] focus:ring-2 focus:ring-[#4C9877]/20"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700">
                Catégorie
              </label>

              <select
                value={categorie}
                onChange={(e) => setCategorie(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-[#F8FAF9] p-4 text-gray-900 outline-none focus:border-[#4C9877]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* NOMBRE DE RÉSULTATS */}
          <div className="mb-6 flex items-center justify-between">
            <p className="font-semibold text-gray-600">
              {chargement
                ? "Chargement..."
                : `${annoncesFiltrees.length} service${annoncesFiltrees.length > 1 ? "s" : ""} trouvé${annoncesFiltrees.length > 1 ? "s" : ""}`}
            </p>

            {(recherche || categorie !== "Toutes les catégories") && (
              <button
                onClick={() => {
                  setRecherche("");
                  setCategorie("Toutes les catégories");
                }}
                className="text-sm font-semibold text-[#4C9877] hover:underline"
              >
                Effacer les filtres
              </button>
            )}
          </div>

          {/* CHARGEMENT */}
          {chargement && (
            <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
              <p className="text-gray-500">Chargement des services...</p>
            </div>
          )}

          {/* ERREUR */}
          {erreur && (
            <div className="rounded-2xl bg-red-50 p-5 text-red-700">
              {erreur}
            </div>
          )}

          {/* AUCUN SERVICE */}
          {!chargement && !erreur && annoncesFiltrees.length === 0 && (
            <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">

              <div className="text-5xl">🔎</div>

              <h3 className="mt-5 text-2xl font-black text-[#173B32]">
                Aucun service trouvé
              </h3>

              <p className="mt-3 text-gray-500">
                Essaie une autre recherche ou une autre catégorie.
              </p>

              <button
                onClick={() => {
                  setRecherche("");
                  setCategorie("Toutes les catégories");
                }}
                className="mt-6 rounded-full bg-[#173B32] px-6 py-3 font-bold text-white hover:bg-[#285B49]"
              >
                Voir tous les services
              </button>

            </div>
          )}

          {/* CARTES DES ANNONCES */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {annoncesFiltrees.map((annonce) => (
              <Link
                key={annonce.id}
                href={`/services/${annonce.id}`}
                className="group flex flex-col rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >

                <div className="flex items-start justify-between gap-3">

                  <span className="rounded-full bg-[#E8F5EC] px-4 py-2 text-xs font-bold text-[#347451]">
                    {annonce.categorie}
                  </span>

                  <span className="text-xs font-medium text-gray-400">
                    Service KOLI
                  </span>

                </div>

                <h3 className="mt-6 text-xl font-black text-[#173B32] transition group-hover:text-[#4C9877]">
                  {annonce.titre}
                </h3>

                <p className="mt-3 min-h-20 whitespace-pre-line text-sm leading-6 text-gray-500">
                  {annonce.description.length > 130
                    ? annonce.description.slice(0, 130) + "..."
                    : annonce.description}
                </p>

                <div className="mt-auto border-t border-gray-100 pt-5">

                  <div className="flex items-center justify-between gap-3">

                    <span className="text-sm font-medium text-gray-500">
                      📍 {annonce.ville}
                    </span>

                    <span className="text-xl font-black text-[#347451]">
                      {Number(annonce.prix).toFixed(2)} €
                    </span>

                  </div>

                  <div className="mt-5 flex items-center justify-between font-bold text-[#173B32]">
                    <span className="text-sm">Découvrir le service</span>
                    <span className="transition group-hover:translate-x-1">→</span>
                  </div>

                </div>

              </Link>
            ))}

          </div>

        </div>
      </section>

      {/* PIED DE PAGE */}
      <footer className="bg-[#173B32] px-5 py-8 text-center text-sm text-gray-300">
        © 2026 KOLI · Les services entre particuliers.
      </footer>

    </main>
  );
}
