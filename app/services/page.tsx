
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
      const texte = recherche.toLowerCase();

      const correspondRecherche =
        annonce.titre.toLowerCase().includes(texte) ||
        annonce.description.toLowerCase().includes(texte) ||
        annonce.ville.toLowerCase().includes(texte);

      const correspondCategorie =
        categorie === "Toutes les catégories" ||
        annonce.categorie === categorie;

      return correspondRecherche && correspondCategorie;
    });
  }, [annonces, recherche, categorie]);

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Retour à l'accueil
          </Link>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Découvrir les services
          </h1>

          <p className="mt-2 text-gray-600">
            Trouvez quelqu'un pour vous aider près de chez vous.
          </p>
        </div>

        <div className="mb-8 grid gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-2">
          <input
            type="text"
            placeholder="Rechercher un service ou une ville..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500"
          />

          <select
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {chargement && (
          <p className="py-10 text-center text-gray-600">
            Chargement des services...
          </p>
        )}

        {erreur && (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">{erreur}</p>
        )}

        {!chargement && !erreur && annoncesFiltrees.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              Aucun service trouvé
            </h2>
            <p className="mt-2 text-gray-600">
              Essayez une autre recherche ou une autre catégorie.
            </p>
          </div>
        )}

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {annoncesFiltrees.map((annonce) => (
            <Link
              key={annonce.id}
              href={`/services/${annonce.id}`}
              className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                {annonce.categorie}
              </span>

              <h2 className="mt-4 text-xl font-bold text-gray-900">
                {annonce.titre}
              </h2>

              <p className="mt-2 min-h-16 text-sm leading-6 text-gray-600">
                {annonce.description}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                <span className="text-sm text-gray-500">
                  📍 {annonce.ville}
                </span>

                <span className="text-lg font-bold text-blue-600">
                  {Number(annonce.prix).toFixed(2)} €
                </span>
              </div>

              <p className="mt-4 text-sm font-semibold text-blue-600">
                Voir le détail →
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/mon-espace/annonces/nouvelle"
            className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Publier un service
          </Link>
        </div>
      </div>
    </main>
  );
}
