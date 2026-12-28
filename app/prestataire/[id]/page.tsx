"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navigation from "@/app/composants/Navigation";

type Profil = {
  id: string;
  prenom: string | null;
  nom: string | null;
  ville: string | null;
  description: string | null;
};

type Annonce = {
  id: string;
  titre: string;
  categorie: string;
  description: string;
  prix: number;
  ville: string;
};

type Avis = {
  id: string;
  note: number;
  commentaire: string | null;
  created_at: string;
};

function ProfilPrestataire() {
  const params = useParams();
  const id = params.id as string;

  const [profil, setProfil] = useState<Profil | null>(null);
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [avis, setAvis] = useState<Avis[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerProfil() {
      const { data: donneesProfil, error: erreurProfil } = await supabase
        .from("profiles")
        .select("id, prenom, nom, ville, description")
        .eq("id", id)
        .maybeSingle();

      if (!actif) return;

      if (erreurProfil || !donneesProfil) {
        setErreur("Ce profil est introuvable.");
        setChargement(false);
        return;
      }

      setProfil(donneesProfil as Profil);

      const { data: donneesAnnonces } = await supabase
        .from("annonces")
        .select("id, titre, categorie, description, prix, ville")
        .eq("user_id", id)
        .order("created_at", { ascending: false });

      if (!actif) return;

      setAnnonces((donneesAnnonces || []) as Annonce[]);

      const { data: donneesAvis } = await supabase
        .from("avis")
        .select("id, note, commentaire, created_at")
        .eq("travailleur_id", id)
        .order("created_at", { ascending: false });

      if (!actif) return;

      setAvis((donneesAvis || []) as Avis[]);
      setChargement(false);
    }

    if (id) {
      chargerProfil();
    }

    return () => {
      actif = false;
    };
  }, [id]);

  if (chargement) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7F5]">
        <p className="font-semibold text-[#173B32]">
          Chargement du profil...
        </p>
      </main>
    );
  }

  if (erreur || !profil) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F5] px-5 text-center">
        <div className="rounded-3xl bg-white p-10 shadow-sm">
          <div className="text-5xl">👤</div>

          <h1 className="mt-5 text-2xl font-black text-[#173B32]">
            Profil introuvable
          </h1>

          <p className="mt-3 text-gray-500">{erreur}</p>

          <Link
            href="/services"
            className="mt-6 inline-block rounded-full bg-[#173B32] px-6 py-3 font-bold text-white"
          >
            Retour aux services
          </Link>
        </div>
      </main>
    );
  }

  const nomPrestataire =
    [profil.prenom, profil.nom].filter(Boolean).join(" ") ||
    "Membre KOLI";

  const moyenne =
    avis.length > 0
      ? avis.reduce((total, evaluation) => total + evaluation.note, 0) /
        avis.length
      : 0;

  function afficherDate(date: string) {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#F4F7F5]">

      <Navigation />

      <div className="mx-auto max-w-6xl px-5 py-10">

        <Link
          href="/services"
          className="font-semibold text-[#4C9877] hover:underline"
        >
          ← Retour aux services
        </Link>

        {/* PRÉSENTATION DU PRESTATAIRE */}

        <section className="mt-8 rounded-3xl border border-gray-100 bg-white p-8 shadow-sm md:p-10">

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">

            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-4xl font-black text-[#347451]">
              {profil.prenom?.charAt(0).toUpperCase() || "K"}
            </div>

            <div className="flex-1">

              <p className="text-sm font-bold uppercase tracking-widest text-[#4C9877]">
                Profil prestataire
              </p>

              <h1 className="mt-2 text-3xl font-black text-[#173B32]">
                {nomPrestataire}
              </h1>

              {profil.ville && (
                <p className="mt-2 text-gray-500">
                  📍 {profil.ville}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-3">

                {avis.length > 0 ? (
                  <span className="rounded-full bg-[#FFF6DF] px-4 py-2 text-sm font-bold text-[#956B16]">
                    ⭐ {moyenne.toFixed(1)} / 5 · {avis.length} avis
                  </span>
                ) : (
                  <span className="rounded-full bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-500">
                    Aucun avis pour le moment
                  </span>
                )}

                <span className="rounded-full bg-[#E8F5EC] px-4 py-2 text-sm font-bold text-[#347451]">
                  {annonces.length} annonce{annonces.length > 1 ? "s" : ""}
                </span>

              </div>

            </div>

          </div>

          {profil.description && (
            <div className="mt-8 border-t border-gray-100 pt-6">
              <h2 className="font-black text-[#173B32]">
                À propos
              </h2>

              <p className="mt-3 whitespace-pre-wrap leading-8 text-gray-600">
                {profil.description}
              </p>
            </div>
          )}

        </section>

        {/* ANNONCES DU PRESTATAIRE */}

        <section className="mt-10">

          <div className="mb-6">
            <h2 className="text-2xl font-black text-[#173B32]">
              Ses annonces
            </h2>

            <p className="mt-2 text-gray-500">
              Découvrez tous les services proposés par ce prestataire.
            </p>
          </div>

          {annonces.length === 0 ? (

            <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
              <p className="text-4xl">📋</p>
              <p className="mt-3 font-bold text-[#173B32]">
                Aucune annonce publiée
              </p>
            </div>

          ) : (

            <div className="grid gap-5 md:grid-cols-2">

              {annonces.map((annonce) => (

                <Link
                  key={annonce.id}
                  href={`/services/${annonce.id}`}
                  className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >

                  <span className="rounded-full bg-[#E8F5EC] px-3 py-2 text-xs font-bold text-[#347451]">
                    {annonce.categorie}
                  </span>

                  <h3 className="mt-5 text-xl font-black text-[#173B32] group-hover:text-[#4C9877]">
                    {annonce.titre}
                  </h3>

                  <p className="mt-3 line-clamp-3 leading-7 text-gray-500">
                    {annonce.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">

                    <span className="text-sm text-gray-500">
                      📍 {annonce.ville}
                    </span>

                    <span className="text-lg font-black text-[#173B32]">
                      {Number(annonce.prix).toFixed(2)} €
                    </span>

                  </div>

                  <p className="mt-4 text-sm font-bold text-[#4C9877]">
                    Voir le service →
                  </p>

                </Link>

              ))}

            </div>

          )}

        </section>

        {/* ÉVALUATIONS DU PRESTATAIRE */}

        <section className="mt-12">

          <div className="mb-6">
            <h2 className="text-2xl font-black text-[#173B32]">
              Ses évaluations
            </h2>

            <p className="mt-2 text-gray-500">
              Les avis laissés par les clients après leurs prestations.
            </p>
          </div>

          <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm md:p-9">

            {avis.length > 0 ? (

              <>
                <div className="flex flex-wrap items-center gap-5 border-b border-gray-100 pb-7">

                  <div>
                    <p className="text-5xl font-black text-[#173B32]">
                      {moyenne.toFixed(1)}
                    </p>

                    <p className="mt-2 text-yellow-400">
                      {"★".repeat(Math.round(moyenne))}
                      <span className="text-gray-200">
                        {"★".repeat(5 - Math.round(moyenne))}
                      </span>
                    </p>
                  </div>

                  <div>
                    <p className="font-bold text-[#173B32]">
                      {avis.length} évaluation{avis.length > 1 ? "s" : ""}
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
                      Note moyenne des clients
                    </p>
                  </div>

                </div>

                <div className="mt-6 space-y-4">

                  {avis.map((evaluation) => (

                    <div
                      key={evaluation.id}
                      className="rounded-2xl bg-[#FAFCFA] p-5"
                    >

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <div className="text-xl text-yellow-400">
                          {"★".repeat(evaluation.note)}
                          <span className="text-gray-200">
                            {"★".repeat(5 - evaluation.note)}
                          </span>
                        </div>

                        <span className="text-xs text-gray-400">
                          {afficherDate(evaluation.created_at)}
                        </span>

                      </div>

                      <p className="mt-3 font-bold text-[#173B32]">
                        {evaluation.note} / 5
                      </p>

                      {evaluation.commentaire && (
                        <p className="mt-2 whitespace-pre-wrap leading-7 text-gray-600">
                          {evaluation.commentaire}
                        </p>
                      )}

                    </div>

                  ))}

                </div>
              </>

            ) : (

              <div className="py-8 text-center">
                <p className="text-4xl">⭐</p>

                <p className="mt-3 font-bold text-[#173B32]">
                  Pas encore d'évaluation
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Les avis de ses premiers clients apparaîtront ici.
                </p>
              </div>

            )}

          </div>

        </section>

      </div>

      <footer className="mt-12 bg-[#173B32] px-5 py-8 text-center text-sm text-gray-300">
        © 2026 KOLI · Les services entre particuliers.
      </footer>

    </main>
  );
}

export default function ProfilPrestatairePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F7F5]">
          Chargement du profil...
        </main>
      }
    >
      <ProfilPrestataire />
    </Suspense>
  );
}