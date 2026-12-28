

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
  const [succes, setSucces] = useState(false);

  async function publierAnnonce(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setSucces(false);

    if (
      !titre.trim() ||
      !categorie ||
      !description.trim() ||
      !prix ||
      !ville.trim()
    ) {
      setMessage("Merci de remplir tous les champs.");
      return;
    }

    const prixNombre = Number(prix);

    if (!Number.isFinite(prixNombre) || prixNombre < 0) {
      setMessage("Merci de saisir un prix valide.");
      return;
    }

    setChargement(true);

    try {
      const { data: utilisateur, error: erreurConnexion } =
        await supabase.auth.getUser();

      if (erreurConnexion || !utilisateur.user) {
        setMessage("Tu dois être connecté pour publier un service.");
        router.push("/connexion");
        return;
      }

      const { error } = await supabase.from("annonces").insert({
        user_id: utilisateur.user.id,
        titre: titre.trim(),
        categorie,
        description: description.trim(),
        prix: prixNombre,
        ville: ville.trim(),
      });

      if (error) {
        setMessage("Erreur lors de la publication : " + error.message);
        return;
      }

      setSucces(true);
      setMessage("Ton service a bien été publié !");
      setTitre("");
      setCategorie("");
      setDescription("");
      setPrix("");
      setVille("");
    } catch {
      setMessage("Une erreur inattendue est survenue.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F7F5] px-4 py-10">
      <div className="mx-auto max-w-2xl">

        <button
          onClick={() => router.push("/mon-espace")}
          className="mb-6 font-semibold text-[#315D50] hover:text-[#173B32]"
        >
          ← Retour à mon espace
        </button>

        <div className="mb-8">
          <p className="mb-2 font-bold uppercase tracking-widest text-[#4C9877]">
            KOLI · Prestataires
          </p>

          <h1 className="text-3xl font-extrabold text-[#173B32] md:text-4xl">
            Publier un service
          </h1>

          <p className="mt-3 text-gray-600">
            Présente ton savoir-faire et propose tes services aux habitants
            près de chez toi.
          </p>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm md:p-9">

          <form onSubmit={publierAnnonce} className="space-y-6">

            <div>
              <label className="mb-2 block font-semibold text-gray-800">
                Titre de ton service
              </label>

              <input
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                maxLength={100}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 outline-none transition focus:border-[#4C9877] focus:ring-2 focus:ring-[#4C9877]/20"
                placeholder="Exemple : Je propose du jardinage"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-800">
                Catégorie
              </label>

              <select
                value={categorie}
                onChange={(e) => setCategorie(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-[#4C9877]"
                required
              >
                <option value="">Choisir une catégorie</option>
                <option value="Ménage">Ménage et nettoyage</option>
                <option value="Jardinage">Jardinage</option>
                <option value="Déménagement">Déménagement</option>
                <option value="Bricolage">Bricolage</option>
                <option value="Soutien scolaire">Soutien scolaire</option>
                <option value="Informatique">Informatique</option>
                <option value="Garde d'enfants">Garde d'enfants</option>
                <option value="Animaux">Animaux</option>
                <option value="Livraison">Livraison et courses</option>
                <option value="Autre">Autre</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-800">
                Description de ton service
              </label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                rows={5}
                className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-[#4C9877]"
                placeholder="Explique ce que tu proposes, ton expérience et tes disponibilités..."
                required
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {description.length}/2000 caractères
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-800">
                Prix en euros (€)
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={prix}
                onChange={(e) => setPrix(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-[#4C9877]"
                placeholder="Exemple : 20"
                required
              />

              <p className="mt-1 text-xs text-gray-500">
                Indique ton tarif pour ce service.
              </p>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-gray-800">
                Ville
              </label>

              <input
                value={ville}
                onChange={(e) => setVille(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-4 outline-none focus:border-[#4C9877]"
                placeholder="Exemple : Lyon"
                required
              />
            </div>

            {message && (
              <div
                className={`rounded-xl p-4 text-sm font-medium ${
                  succes
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={chargement}
              className="w-full rounded-xl bg-[#173B32] p-4 font-bold text-white transition hover:bg-[#285B49] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {chargement ? "Publication en cours..." : "Publier mon service →"}
            </button>

          </form>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          En publiant ton service, tu le rends visible aux utilisateurs de KOLI.
        </p>

      </div>
    </main>
  );
}
