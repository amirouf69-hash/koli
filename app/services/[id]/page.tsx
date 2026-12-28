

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
  const [contactChargement, setContactChargement] = useState(false);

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
    if (!annonce || contactChargement) return;

    setContactChargement(true);

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.push("/connexion");
        return;
      }

      if (data.user.id === annonce.user_id) {
        alert("C'est votre propre annonce !");
        return;
      }

      router.push(
        `/mon-espace/messages/${annonce.id}?avec=${annonce.user_id}`
      );
    } catch {
      alert("Impossible de contacter ce prestataire pour le moment.");
    } finally {
      setContactChargement(false);
    }
  }

  if (chargement) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7F5]">
        <p className="font-semibold text-[#173B32]">
          Chargement du service...
        </p>
      </main>
    );
  }

  if (erreur || !annonce) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F5] px-5 text-center">
        <div className="rounded-3xl bg-white p-10 shadow-sm">
          <div className="text-5xl">🔎</div>

          <h1 className="mt-5 text-2xl font-black text-[#173B32]">
            Service introuvable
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
    [profil?.prenom, profil?.nom].filter(Boolean).join(" ") ||
    "Membre KOLI";

  return (
    <main className="min-h-screen bg-[#F4F7F5]">

      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">

          <Link href="/" className="text-3xl font-black text-[#173B32]">
            KOLI<span className="text-[#75B992]">.</span>
          </Link>

          <Link
            href="/mon-espace"
            className="rounded-full bg-[#173B32] px-5 py-3 text-sm font-bold text-white hover:bg-[#285B49]"
          >
            Mon espace
          </Link>

        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">

        <Link
          href="/services"
          className="font-semibold text-[#4C9877] hover:underline"
        >
          ← Retour aux services
        </Link>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">

          <section className="space-y-6 lg:col-span-2">

            <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm md:p-10">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <span className="rounded-full bg-[#E8F5EC] px-4 py-2 text-sm font-bold text-[#347451]">
                  {annonce.categorie}
                </span>

                <span className="text-sm text-gray-400">
                  Service proposé sur KOLI
                </span>

              </div>

              <h1 className="mt-7 text-3xl font-black leading-tight text-[#173B32] md:text-4xl">
                {annonce.titre}
              </h1>

              <div className="mt-5 flex flex-wrap gap-5 text-sm text-gray-500">
                <span>📍 {annonce.ville}</span>
                <span>🤝 Entre particuliers</span>
              </div>

              <div className="my-8 border-t border-gray-100" />

              <h2 className="text-xl font-black text-[#173B32]">
                Description du service
              </h2>

              <p className="mt-4 whitespace-pre-wrap text-base leading-8 text-gray-600">
                {annonce.description}
              </p>

            </div>

            <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm md:p-10">

              <h2 className="text-xl font-black text-[#173B32]">
                À propos du prestataire
              </h2>

              <div className="mt-6 flex items-center gap-4">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5EC] text-2xl font-black text-[#347451]">
                  {profil?.prenom?.charAt(0).toUpperCase() || "K"}
                </div>

                <div>
                  <p className="text-lg font-bold text-[#173B32]">
                    {nomPrestataire}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Membre de la communauté KOLI
                  </p>
                </div>

              </div>

              {profil?.ville && (
                <p className="mt-5 text-sm text-gray-500">
                  📍 Habite à {profil.ville}
                </p>
              )}

              {profil?.description && (
                <p className="mt-5 leading-7 text-gray-600">
                  {profil.description}
                </p>
              )}

            </div>

          </section>

          <aside className="h-fit rounded-3xl border border-gray-100 bg-white p-7 shadow-sm lg:sticky lg:top-6">

            <p className="text-sm font-bold uppercase tracking-widest text-[#4C9877]">
              Tarif proposé
            </p>

            <p className="mt-3 text-4xl font-black text-[#173B32]">
              {Number(annonce.prix).toFixed(2)} €
            </p>

            <p className="mt-2 text-sm text-gray-400">
              Prix indiqué par le prestataire
            </p>

            <div className="my-7 border-t border-gray-100" />

            <div className="space-y-4 text-sm text-gray-600">
              <p>✓ Contact direct avec le prestataire</p>
              <p>✓ Service proposé localement</p>
              <p>✓ Échange via la messagerie KOLI</p>
            </div>

            <button
              onClick={contacterPersonne}
              disabled={contactChargement}
              className="mt-8 w-full rounded-full bg-[#173B32] px-6 py-4 font-bold text-white transition hover:bg-[#285B49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {contactChargement
                ? "Chargement..."
                : "Contacter le prestataire →"}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-gray-400">
              Connecte-toi pour échanger avec ce prestataire.
            </p>

          </aside>

        </div>

      </div>

      <footer className="mt-10 bg-[#173B32] px-5 py-8 text-center text-sm text-gray-300">
        © 2026 KOLI · Les services entre particuliers.
      </footer>

    </main>
  );
}

export default function DetailServicePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F7F5]">
          Chargement du service...
        </main>
      }
    >
      <DetailService />
    </Suspense>
  );
}
