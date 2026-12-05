
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Profil() {
  const router = useRouter();

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [message, setMessage] = useState("");

  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [ville, setVille] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    async function chargerProfil() {
      const { data: utilisateur } = await supabase.auth.getUser();

      if (!utilisateur.user) {
        router.push("/connexion");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", utilisateur.user.id)
        .maybeSingle();

      if (error) {
        setMessage("Impossible de charger ton profil.");
      }

      if (data) {
        setPrenom(data.prenom || "");
        setNom(data.nom || "");
        setTelephone(data.telephone || "");
        setVille(data.ville || "");
        setDescription(data.description || "");
      }

      setChargement(false);
    }

    chargerProfil();
  }, [router]);

  async function enregistrerProfil(e: React.FormEvent) {
    e.preventDefault();
    setEnregistrement(true);
    setMessage("");

    const { data: utilisateur } = await supabase.auth.getUser();

    if (!utilisateur.user) {
      router.push("/connexion");
      return;
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: utilisateur.user.id,
        prenom,
        nom,
        telephone,
        ville,
        description,
      },
      { onConflict: "id" }
    );

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setMessage("Ton profil a bien été enregistré !");
    }

    setEnregistrement(false);
  }

  if (chargement) {
    return <p className="p-8">Chargement de ton profil...</p>;
  }

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow">
        <button
          onClick={() => router.push("/mon-espace")}
          className="mb-6 text-blue-600"
        >
          ← Retour à mon espace
        </button>

        <h1 className="mb-2 text-3xl font-bold">Mon profil</h1>
        <p className="mb-6 text-gray-600">
          Présente-toi aux autres membres de KOLI.
        </p>

        <form onSubmit={enregistrerProfil} className="space-y-4">
          <div>
            <label className="mb-1 block font-medium">Prénom</label>
            <input
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Ton prénom"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Nom</label>
            <input
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Ton nom"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Téléphone</label>
            <input
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Ton numéro de téléphone"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Ville</label>
            <input
              value={ville}
              onChange={(e) => setVille(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Exemple : Lyon"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Présentation</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border p-3"
              rows={4}
              placeholder="Présente-toi en quelques mots..."
            />
          </div>

          <button
            type="submit"
            disabled={enregistrement}
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {enregistrement ? "Enregistrement..." : "Enregistrer mon profil"}
          </button>

          {message && <p className="text-sm">{message}</p>}
        </form>
      </div>
    </main>
  );
}
