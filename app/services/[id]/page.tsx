
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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

type Profil = {
  prenom: string | null;
  nom: string | null;
  ville: string | null;
  description: string | null;
};

function DetailService() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [annonce, setAnnonce] = useState<Annonce | null>(null);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    async function chargerService() {
      const { data, error } = await supabase
        .from("annonces")
        .select("*")
        .eq("id", id)
        .single();

      if (!actif) return;

      if (error || !data) {
        setErreur("Ce service est introuvable.");
        setChargement(false);
        return;
      }

      setAnnonce(data as Annonce);

      const { data: donneesProfil } = await supabase
        .from("profiles")
        .select("prenom, nom, ville, description")
        .eq("id", data.user_id)
        .maybeSingle();

      if (!actif) return;

      setProfil(donneesProfil as Profil | null);
      setChargement(false);
    }

    if (id) {
      chargerService();
    }

    return () => {
      actif = false;
    };
  }, [id]);

  async function contacterPersonne() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      router.push("/connexion");
      return;
    }

    if (data.user.id === annonce?.user_id) {
      alert("C'est votre propre annonce !");
      return;
    }

    if (!annonce) return;

    router.push(
      `/mon-espace/messages/${annonce.id}?avec=${annonce.user_id}`
    );
  }

  if (chargement) {
    return (
      <main className="min-h-screen bg-gray-50 p-10 text-center">
        Chargement du service...
      </main>
    );
  }

  if (erreur || !annonce) {
    return (
      <main className="min-h-screen bg-gray-50 p-10 text-center">
        <p className="text-red-600">{erreur}</p>
        <Link href="/services" className="mt-4 inline-block text-blue-600">
          Retour aux services
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/services" className="text-sm text-blue-600 hover:underline">
          ← Retour aux services
        </Link>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
            {annonce.categorie}
          </span>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            {annonce.titre}
          </h1>

          <p className="mt-4 whitespace-pre-wrap leading-7 text-gray-700">
            {annonce.description}
          </p>

          <div className="mt-6 flex flex-wrap gap-6 border-t border-gray-100 pt-5">
            <div>
              <p className="text-sm text-gray-500">Ville</p>
              <p className="font-semibold text-gray-900">{annonce.ville}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Prix</p>
              <p className="text-xl font-bold text-blue-600">
                {Number(annonce.prix).toFixed(2)} €
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            À propos du prestataire
          </h2>

          {profil ? (
            <>
              <p className="mt-3 font-semibold text-gray-900">
                {[profil.prenom, profil.nom].filter(Boolean).join(" ") ||
                  "Membre KOLI"}
              </p>

              {profil.ville && (
                <p className="mt-1 text-sm text-gray-600">
                  📍 {profil.ville}
                </p>
              )}

              {profil.description && (
                <p className="mt-3 text-gray-600">{profil.description}</p>
              )}
            </>
          ) : (
            <p className="mt-3 text-gray-600">Membre KOLI</p>
          )}

          <button
            onClick={contacterPersonne}
            className="mt-6 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Contacter cette personne
          </button>
        </div>
      </div>
    </main>
  );
}

export default function DetailServicePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-50 p-10 text-center">
          Chargement du service...
        </main>
      }
    >
      <DetailService />
    </Suspense>
  );
}
