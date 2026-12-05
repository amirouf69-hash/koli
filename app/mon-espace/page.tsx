
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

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
    return <p>Chargement de ton espace KOLI...</p>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Mon espace KOLI
        </h1>

        <p className="mb-8 text-gray-600">
          Bienvenue sur ton espace personnel !
        </p>

        <div className="mb-6 rounded-xl bg-white p-6 shadow">
          <h2 className="mb-2 text-xl font-bold">Mon compte</h2>
          <p className="text-gray-600">{email}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={() => router.push("/mon-espace/profil")}
            className="rounded-xl bg-white p-6 text-left shadow hover:bg-gray-50"
          >
            <h2 className="text-xl font-bold">Mon profil</h2>
            <p className="mt-2 text-gray-600">
              Gérer mes informations personnelles
            </p>
          </button>

          <button
            onClick={() => router.push("/mon-espace/annonces")}
            className="rounded-xl bg-white p-6 text-left shadow hover:bg-gray-50"
          >
            <h2 className="text-xl font-bold">Mes annonces</h2>
            <p className="mt-2 text-gray-600">
              Voir et gérer mes services
            </p>
          </button>

          <button
            onClick={() => router.push("/mon-espace/messages")}
            className="rounded-xl bg-white p-6 text-left shadow hover:bg-gray-50"
          >
            <h2 className="text-xl font-bold">Mes messages</h2>
            <p className="mt-2 text-gray-600">
              Retrouver mes conversations
            </p>
          </button>

          <button
            onClick={() => router.push("/mon-espace/annonces/nouvelle")}
            className="rounded-xl bg-blue-600 p-6 text-left text-white shadow hover:bg-blue-700"
          >
            <h2 className="text-xl font-bold">+ Publier un service</h2>
            <p className="mt-2 text-blue-100">
              Proposer un service sur KOLI
            </p>
          </button>
        </div>

        <button
          onClick={deconnexion}
          className="mt-8 rounded-lg bg-red-600 px-6 py-3 font-semibold text-white hover:bg-red-700"
        >
          Se déconnecter
        </button>
      </div>
    </main>
  );
}
