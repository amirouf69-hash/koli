
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function NouvelleAnnonce() {
  const router = useRouter();

  const [titre, setTitre] = useState("");
  const [categorie, setCategorie] = useState("");
  const [description, setDescription] = useState("");
  const [prix, setPrix] = useState("");
  const [ville, setVille] = useState("");
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState("");

  async function publierAnnonce(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!titre.trim() || !categorie || !description.trim() || !prix || !ville.trim()) {
      setMessage("Merci de remplir tous les champs.");
      return;
    }

    if (Number(prix) < 0 || !Number.isFinite(Number(prix))) {
      setMessage("Le prix doit être un nombre positif.");
      return;
    }

    setChargement(true);

    const { data: utilisateur, error: erreurConnexion } =
      await supabase.auth.getUser();

    if (erreurConnexion || !utilisateur.user) {
      setMessage("Tu dois être connecté pour publier un service.");
      setChargement(false);
      router.push("/connexion");
      return;
    }

    const { error } = await supabase.from("annonces").insert({
      user_id: utilisateur.user.id,
      titre: titre.trim(),
      categorie,
      description: description.trim(),
      prix: Number(prix),
      ville: ville.trim(),
    });

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setMessage("Ton service a bien été publié !");
      setTitre("");
      setCategorie("");
      setDescription("");
      setPrix("");
      setVille("");
    }

    setChargement(false);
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

        <h1 className="mb-2 text-3xl font-bold">Publier un service</h1>
        <p className="mb-6 text-gray-600">
          Propose tes services aux habitants près de chez toi.
        </p>

        <form onSubmit={publierAnnonce} className="space-y-4">
          <div>
            <label className="mb-1 block font-medium">Titre du service</label>
            <input
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Exemple : Je propose du jardinage"
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Catégorie</label>
            <select
              value={categorie}
              onChange={(e) => setCategorie(e.target.value)}
              className="w-full rounded-lg border p-3"
              required
            >
              <option value="">Choisir une catégorie</option>
              <option value="Ménage">Ménage</option>
              <option value="Jardinage">Jardinage</option>
              <option value="Déménagement">Aide au déménagement</option>
              <option value="Bricolage">Bricolage</option>
              <option value="Soutien scolaire">Soutien scolaire</option>
              <option value="Informatique">Informatique</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border p-3"
              rows={4}
              placeholder="Décris ton service..."
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Prix en euros (€)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={prix}
              onChange={(e) => setPrix(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Exemple : 20"
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Ville</label>
            <input
              value={ville}
              onChange={(e) => setVille(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Exemple : Lyon"
              required
            />
          </div>

          <button
            type="submit"
            disabled={chargement}
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {chargement ? "Publication..." : "Publier mon service"}
          </button>

          {message && <p className="text-sm">{message}</p>}
        </form>
      </div>
    </main>
  );
}
