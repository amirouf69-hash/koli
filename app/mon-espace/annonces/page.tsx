
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

export default function MesAnnonces() {
  const router = useRouter();

  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function chargerAnnonces() {
      const { data: utilisateur } = await supabase.auth.getUser();

      if (!utilisateur.user) {
        router.push("/connexion");
        return;
      }

      const { data, error } = await supabase
        .from("annonces")
        .select("*")
        .eq("user_id", utilisateur.user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setMessage("Erreur : " + error.message);
      } else {
        setAnnonces(data || []);
      }

      setChargement(false);
    }

    chargerAnnonces();
  }, [router]);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => router.push("/mon-espace")}
          className="mb-6 text-blue-600"
        >
          ← Retour à mon espace
        </button>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Mes annonces</h1>
            <p className="mt-2 text-gray-600">
              Retrouve tous les services que tu as publiés.
            </p>
          </div>

          <button
            onClick={() => router.push("/mon-espace/annonces/nouvelle")}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Publier un service
          </button>
        </div>

        {chargement ? (
          <p>Chargement de tes annonces...</p>
        ) : message ? (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">{message}</p>
        ) : annonces.length === 0 ? (
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-bold">Aucune annonce pour le moment</h2>
            <p className="mt-2 text-gray-600">
              Publie ton premier service sur KOLI !
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {annonces.map((annonce) => (
              <article
                key={annonce.id}
                className="rounded-xl bg-white p-6 shadow"
              >
                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700">
                  {annonce.categorie}
                </span>

                <h2 className="mt-4 text-xl font-bold">{annonce.titre}</h2>

                <p className="mt-2 text-gray-600">
                  {annonce.description}
                </p>

                <div className="mt-4 flex justify-between border-t pt-4">
                  <span className="text-gray-600">{annonce.ville}</span>
                  <strong className="text-lg text-blue-600">
                    {Number(annonce.prix).toFixed(2)} €
                  </strong>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
