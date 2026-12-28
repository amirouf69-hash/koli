
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navigation from "@/app/composants/Navigation";

export default function MonEspace() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function verifierConnexion() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.push("/connexion");
        return;
      }

      setEmail(data.user.email || "");
      setChargement(false);
    }

    verifierConnexion();
  }, [router]);

  async function deconnexion() {
    await supabase.auth.signOut();
    router.push("/connexion");
  }

  if (chargement) {
    return (
      <main className="flex min-h-screen flex-col bg-[#F5F8F5]">
        <Navigation />

        <div className="flex flex-1 items-center justify-center">
          <p className="font-semibold text-[#173B32]">
            Chargement de ton espace KOLI...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F8F5] text-[#173B32]">

      <Navigation />

      {/* CONTENU PRINCIPAL */}
      <section className="mx-auto max-w-5xl px-5 py-12">

        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#4C9877]">
            BIENVENUE CHEZ KOLI
          </p>

          <h1 className="text-4xl font-black">
            Mon espace personnel
          </h1>

          <p className="mt-3 text-gray-500">
            Gère ton compte, tes annonces et tes conversations.
          </p>
        </div>

        {/* INFORMATIONS DU COMPTE */}
        <div className="mb-8 rounded-3xl border border-[#E5ECE6] bg-white p-7 shadow-sm">
          <div className="flex items-center gap-4">

            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F5EC] text-3xl">
              👤
            </div>

            <div>
              <h2 className="text-xl font-black">
                Mon compte
              </h2>

              <p className="mt-1 text-gray-500">
                {email}
              </p>
            </div>

          </div>
        </div>

        {/* LES RUBRIQUES */}
        <div className="mb-8 grid gap-5 sm:grid-cols-2">

          {/* MON PROFIL */}
          <Link
            href="/mon-espace/profil"
            className="rounded-3xl border border-[#E5ECE6] bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-5 text-4xl">👤</div>

            <h2 className="text-xl font-black">
              Mon profil
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Gérer mes informations personnelles.
            </p>

            <p className="mt-5 font-bold text-[#4C9877]">
              Modifier mon profil →
            </p>
          </Link>

          {/* MES ANNONCES */}
          <Link
            href="/mon-espace/annonces"
            className="rounded-3xl border border-[#E5ECE6] bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-5 text-4xl">📦</div>

            <h2 className="text-xl font-black">
              Mes annonces
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Voir et gérer les services que j'ai publiés.
            </p>

            <p className="mt-5 font-bold text-[#4C9877]">
              Voir mes annonces →
            </p>
          </Link>

          {/* MES MESSAGES */}
          <Link
            href="/mon-espace/messages"
            className="rounded-3xl border border-[#E5ECE6] bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="mb-5 text-4xl">💬</div>

            <h2 className="text-xl font-black">
              Mes messages
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Retrouver toutes mes conversations.
            </p>

            <p className="mt-5 font-bold text-[#4C9877]">
              Ouvrir mes messages →
            </p>
          </Link>

          {/* PUBLIER UN SERVICE - NOUVEAU VERT CLAIR */}
          <Link
            href="/mon-espace/annonces/nouvelle"
            className="rounded-3xl border border-[#BDEBCF] bg-[#DDF5E5] p-7 text-[#173B32] shadow-sm transition hover:-translate-y-1 hover:border-[#A7E5BF] hover:bg-[#C9EED5] hover:shadow-lg"
          >
            <div className="mb-5 text-4xl">➕</div>

            <h2 className="text-xl font-black">
              Publier un service
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#547366]">
              Proposer tes compétences aux autres membres de KOLI.
            </p>

            <p className="mt-5 font-bold text-[#347A59]">
              Créer une annonce →
            </p>
          </Link>

        </div>

        {/* DÉCONNEXION */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E5ECE6] bg-white p-6">

          <div>
            <h2 className="font-bold">
              Déconnexion
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Quitter ton compte KOLI.
            </p>
          </div>

          <button
            type="button"
            onClick={deconnexion}
            className="rounded-full bg-red-50 px-6 py-3 font-bold text-red-600 transition hover:bg-red-100"
          >
            Se déconnecter
          </button>

        </div>

      </section>

      {/* PIED DE PAGE */}
      <footer className="bg-[#102D2A] px-5 py-8 text-center text-sm text-gray-300">

        <Link href="/" className="text-2xl font-black text-white">
          KOLI.
        </Link>

        <p className="mt-2">
          Un coup de main, près de chez vous.
        </p>

        <p className="mt-4 text-xs text-gray-400">
          © 2026 KOLI. Tous droits réservés.
        </p>

      </footer>

    </main>
  );
}
