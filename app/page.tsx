
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navigation from "@/app/composants/Navigation";
import { supabase } from "@/lib/supabase";

type Annonce = {
  id: string;
  user_id: string;
  titre: string;
  categorie: string;
  description: string;
  prix: number;
  ville: string;
  created_at: string;
};

const icones: Record<string, string> = {
  Bricolage: "🛠️",
  Ménage: "🧹",
  Jardinage: "🌳",
  Déménagement: "📦",
  Informatique: "💻",
  Animaux: "🐶",
  Autre: "✨",
};

export default function Home() {
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [recherche, setRecherche] = useState("");
  const [categorieChoisie, setCategorieChoisie] = useState("Tous");
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerAccueil() {
      const { data, error } = await supabase
        .from("annonces")
        .select("id, user_id, titre, categorie, description, prix, ville, created_at")
        .order("created_at", { ascending: false });

      if (!actif) return;

      if (error) {
        setErreur("Impossible de charger les annonces. Réessaie plus tard.");
      } else {
        setAnnonces((data ?? []) as Annonce[]);
      }

      setChargement(false);
    }

    chargerAccueil();

    return () => {
      actif = false;
    };
  }, []);

  const categories = useMemo(() => {
    return [
      "Tous",
      ...Array.from(
        new Set(annonces.map((annonce) => annonce.categorie).filter(Boolean))
      ),
    ];
  }, [annonces]);

  const annoncesFiltrees = useMemo(() => {
    return annonces.filter((annonce) => {
      const correspondCategorie =
        categorieChoisie === "Tous" ||
        annonce.categorie === categorieChoisie;

      const rechercheMinuscule = recherche.toLowerCase();

      const correspondRecherche =
        annonce.titre.toLowerCase().includes(rechercheMinuscule) ||
        annonce.description.toLowerCase().includes(rechercheMinuscule) ||
        annonce.categorie.toLowerCase().includes(rechercheMinuscule) ||
        annonce.ville.toLowerCase().includes(rechercheMinuscule);

      return correspondCategorie && correspondRecherche;
    });
  }, [annonces, categorieChoisie, recherche]);

  const annoncesAccueil = annoncesFiltrees.slice(0, 6);

  return (
    <main className="min-h-screen bg-[#F5F8F5] text-[#173B32]">

      {/* NAVIGATION COMMUNE */}
      <Navigation />

      {/* GRANDE SECTION D'ACCUEIL */}
      <section className="relative overflow-hidden bg-[#173B32] px-5 py-20 text-white md:py-28">

        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#4C9877] opacity-30 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#4C9877] opacity-30 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">

          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm text-[#A7E5BF]">
            ✨ Les services entre particuliers
          </span>

          <h1 className="mt-7 text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-7xl">
            Un coup de main,
            <br />
            <span className="text-[#A7E5BF]">
              près de chez vous.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">
            Trouvez une personne pour vous aider ou proposez vos compétences.
            Bricolage, ménage, jardinage et bien plus encore.
          </p>

          <div className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 sm:flex-row">

            <input
              type="text"
              value={recherche}
              onChange={(e) => {
                setRecherche(e.target.value);
                setCategorieChoisie("Tous");
              }}
              placeholder="Quel service recherchez-vous ?"
              className="min-w-0 flex-1 rounded-xl px-4 py-4 text-base text-[#173B32] outline-none placeholder:text-gray-400"
            />

            <a
              href="#annonces"
              className="rounded-xl bg-[#4C9877] px-8 py-4 text-center font-bold text-white transition hover:bg-[#28634E]"
            >
              Rechercher →
            </a>

          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4">

            <Link
              href="/services"
              className="rounded-full bg-[#A7E5BF] px-7 py-3.5 font-bold text-[#173B32] transition hover:bg-white"
            >
              Voir toutes les annonces
            </Link>

            <Link
              href="/mon-espace/annonces/nouvelle"
              className="rounded-full border border-white/40 px-7 py-3.5 font-bold text-white transition hover:bg-white/10"
            >
              Proposer un service
            </Link>

          </div>

        </div>
      </section>

      {/* ANNONCES */}
      <section id="annonces" className="mx-auto max-w-7xl px-5 py-20">

        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#4C9877]">
              Les annonces KOLI
            </p>

            <h2 className="text-3xl font-black md:text-4xl">
              Trouvez le service qu'il vous faut.
            </h2>

            <p className="mt-3 text-gray-500">
              Découvrez les dernières annonces publiées par les membres.
            </p>
          </div>

          <Link
            href="/services"
            className="font-bold text-[#4C9877] hover:underline"
          >
            Voir toutes les annonces →
          </Link>

        </div>

        {/* CATÉGORIES */}
        <div className="mb-9 flex flex-wrap gap-3">

          {categories.map((categorie) => (
            <button
              key={categorie}
              onClick={() => setCategorieChoisie(categorie)}
              className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${
                categorieChoisie === categorie
                  ? "border-[#173B32] bg-[#173B32] text-white"
                  : "border-[#DCE8DF] bg-white text-[#173B32] hover:border-[#4C9877]"
              }`}
            >
              {categorie === "Tous"
                ? "✨"
                : icones[categorie] ?? "✨"}{" "}
              {categorie}
            </button>
          ))}

        </div>

        {/* NOMBRE DE RÉSULTATS */}
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-lg font-bold">
            Annonces disponibles
          </h3>

          <span className="text-sm text-gray-500">
            {annoncesFiltrees.length} résultat(s)
          </span>
        </div>

        {/* CHARGEMENT */}
        {chargement && (
          <div className="rounded-3xl bg-white p-12 text-center">
            <p className="text-lg font-semibold">
              Chargement des annonces...
            </p>
          </div>
        )}

        {/* ERREUR */}
        {!chargement && erreur && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            {erreur}
          </div>
        )}

        {/* CARTES DES ANNONCES */}
        {!chargement && !erreur && annoncesAccueil.length > 0 && (

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {annoncesAccueil.map((annonce) => (

              <Link
                key={annonce.id}
                href={`/services/${annonce.id}`}
                className="group flex flex-col rounded-3xl border border-[#E5ECE6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >

                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5EC] text-3xl">
                  {icones[annonce.categorie] ?? "✨"}
                </div>

                <span className="text-xs font-bold uppercase tracking-wider text-[#4C9877]">
                  {annonce.categorie}
                </span>

                <h3 className="mt-3 text-xl font-bold transition group-hover:text-[#4C9877]">
                  {annonce.titre}
                </h3>

                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-gray-500">
                  {annonce.description}
                </p>

                <div className="mt-6 border-t border-[#E9EFEA] pt-5">

                  <div className="flex items-center justify-between gap-3">

                    <div>
                      <p className="text-lg font-black text-[#173B32]">
                        {annonce.prix} €
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        📍 {annonce.ville}
                      </p>
                    </div>

                    <span className="rounded-full bg-[#A7E5BF] px-4 py-2 text-sm font-bold text-[#173B32] transition group-hover:bg-[#4C9877] group-hover:text-white">
                      Voir →
                    </span>

                  </div>

                </div>

              </Link>

            ))}

          </div>
        )}

        {/* AUCUNE ANNONCE */}
        {!chargement && !erreur && annoncesFiltrees.length === 0 && (

          <div className="rounded-3xl border border-[#E5ECE6] bg-white p-12 text-center">

            <p className="text-5xl">🔎</p>

            <h3 className="mt-5 text-xl font-bold">
              Aucune annonce trouvée
            </h3>

            <p className="mt-3 text-gray-500">
              Essaie une autre recherche ou reviens plus tard.
            </p>

            <button
              onClick={() => {
                setRecherche("");
                setCategorieChoisie("Tous");
              }}
              className="mt-6 rounded-full bg-[#173B32] px-6 py-3 font-bold text-white transition hover:bg-[#28634E]"
            >
              Réinitialiser la recherche
            </button>

          </div>

        )}

        {/* VOIR TOUTES LES ANNONCES */}
        {!chargement && annoncesFiltrees.length > 6 && (
          <div className="mt-12 text-center">
            <Link
              href="/services"
              className="inline-block rounded-full bg-[#173B32] px-8 py-4 font-bold text-white transition hover:bg-[#28634E]"
            >
              Découvrir toutes les annonces →
            </Link>
          </div>
        )}

      </section>

      {/* FONCTIONNEMENT */}
      <section className="bg-white px-5 py-20">

        <div className="mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">

            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#4C9877]">
              Comment ça marche ?
            </p>

            <h2 className="text-3xl font-black md:text-4xl">
              Trouver de l'aide n'a jamais été aussi simple.
            </h2>

          </div>

          <div className="grid gap-10 md:grid-cols-3">

            {[
              {
                numero: "01",
                icone: "🔍",
                titre: "Recherchez",
                description: "Trouvez une annonce qui correspond à votre besoin.",
              },
              {
                numero: "02",
                icone: "💬",
                titre: "Contactez",
                description: "Échangez directement avec la personne qui propose le service.",
              },
              {
                numero: "03",
                icone: "🤝",
                titre: "Organisez",
                description: "Convenez ensemble des détails de la prestation.",
              },
            ].map((etape) => (

              <div key={etape.numero} className="text-center">

                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E8F5EC] text-4xl">
                  {etape.icone}
                </div>

                <p className="text-sm font-black text-[#4C9877]">
                  ÉTAPE {etape.numero}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {etape.titre}
                </h3>

                <p className="mx-auto mt-3 max-w-xs leading-7 text-gray-500">
                  {etape.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* ESPACE PRESTATAIRE */}
      <section className="px-5 py-20">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-10 rounded-[2rem] bg-[#173B32] p-9 text-white md:flex-row md:p-16">

          <div className="max-w-xl">

            <p className="mb-4 text-sm font-bold uppercase tracking-widest text-[#A7E5BF]">
              Rejoignez KOLI
            </p>

            <h2 className="text-3xl font-black md:text-4xl">
              Vous proposez des services ?
            </h2>

            <p className="mt-5 leading-7 text-gray-300">
              Mettez vos compétences en avant et trouvez de nouvelles
              opportunités près de chez vous.
            </p>

          </div>

          <Link
            href="/mon-espace/annonces/nouvelle"
            className="shrink-0 rounded-full bg-[#A7E5BF] px-8 py-4 font-bold text-[#173B32] transition hover:bg-white"
          >
            Publier une annonce →
          </Link>

        </div>

      </section>

      {/* PIED DE PAGE */}
      <footer className="bg-[#102D2A] px-5 py-10 text-white">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">

          <div>
            <Link href="/" className="text-3xl font-black">
              KOLI.
            </Link>

            <p className="mt-2 text-sm text-gray-400">
              Un coup de main, près de chez vous.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-300">

            <Link href="/services" className="hover:text-white">
              Annonces
            </Link>

            <Link href="/mon-espace/messages" className="hover:text-white">
              Messages
            </Link>

            <Link href="/mon-espace" className="hover:text-white">
              Mon espace
            </Link>

          </div>

          <p className="text-xs text-gray-400">
            © 2026 KOLI. Tous droits réservés.
          </p>

        </div>

      </footer>

    </main>
  );
}
