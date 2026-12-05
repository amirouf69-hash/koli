
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function Inscription() {
  const router = useRouter();

  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);

  async function creerCompte(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setChargement(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password: motDePasse,
      options: {
        data: {
          full_name: `${prenom} ${nom}`,
        },
      },
    });

    if (error) {
      setMessage(error.message);
      setChargement(false);
      return;
    }

    setMessage(
      data.session
        ? "Ton compte est créé !"
        : "Compte créé ! Vérifie tes e-mails pour confirmer ton adresse."
    );

    setChargement(false);
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-3xl font-bold text-center text-gray-900">
          Rejoins KOLI
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          Crée ton compte gratuitement
        </p>

        <form onSubmit={creerCompte} className="space-y-4">
          <input
            type="text"
            placeholder="Prénom"
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="text"
            placeholder="Nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="email"
            placeholder="Adresse e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full border rounded-lg p-3"
          />

          <input
            type="password"
            placeholder="Mot de passe (6 caractères minimum)"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            minLength={6}
            required
            className="w-full border rounded-lg p-3"
          />

          <button
            type="submit"
            disabled={chargement}
            className="w-full bg-black text-white rounded-lg p-3 font-semibold hover:bg-gray-800 disabled:opacity-50"
          >
            {chargement ? "Création en cours..." : "Créer mon compte"}
          </button>
        </form>

        {message && (
          <p className="mt-5 text-center text-sm text-gray-700">
            {message}
          </p>
        )}

        <p className="text-center text-sm text-gray-500 mt-6">
          Déjà inscrit ?{" "}
          <a href="/connexion" className="font-semibold text-black">
            Se connecter
          </a>
        </p>
      </div>
    </main>
  );
}
