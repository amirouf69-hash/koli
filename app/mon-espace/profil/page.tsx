"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navigation from "@/app/composants/Navigation";

export default function Profil() {
  const router = useRouter();

  const [chargement, setChargement] = useState(true);
  const [enregistrement, setEnregistrement] = useState(false);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState(false);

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
        setErreur(true);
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
    setErreur(false);

    const { data: utilisateur } = await supabase.auth.getUser();

    if (!utilisateur.user) {
      router.push("/connexion");
      return;
    }

    const { error } = await supabase.from("profiles").upsert(
      {
        id: utilisateur.user.id,
        prenom: prenom.trim(),
        nom: nom.trim(),
        telephone: telephone.trim(),
        ville: ville.trim(),
        description: description.trim(),
      },
      { onConflict: "id" }
    );

    if (error) {
      setMessage("Une erreur est survenue lors de l'enregistrement.");
      setErreur(true);
    } else {
      setMessage("Ton profil a bien été enregistré !");
    }

    setEnregistrement(false);
  }

  if (chargement) {
    return (
      <main className="flex min-h-screen flex-col bg-[#F5F8F5]">
        <Navigation />
        <div className="flex flex-1 items-center justify-center">
          <p className="font-semibold text-[#173B32]">
            Chargement de ton profil...
          </p>
        </div>
      </main>
    );
  }

  const initiales =
    `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase() || "K";

  return (
    <main className="min-h-screen bg-[#F5F8F5] text-[#173B32]">

      <Navigation />

      <section className="mx-auto max-w-4xl px-5 py-10">

        {/* RETOUR À MON ESPACE */}
        <button
          type="button"
          onClick={() => router.push("/mon-espace")}
          className="group mb-7 inline-flex items-center gap-3 rounded-xl border border-[#E1EAE2] bg-white px-4 py-3 text-sm font-bold text-[#173B32] shadow-sm transition-all duration-200 hover:border-[#A7E5BF] hover:bg-[#F4FBF6] hover:shadow-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F5EC] text-[#347A59] transition-colors group-hover:bg-[#A7E5BF]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
              <path d="M20 12H9" />
            </svg>
          </span>

          <span>Retour à mon espace</span>
        </button>

        {/* TITRE */}
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-[#4C9877]">
            ESPACE PERSONNEL
          </p>

          <h1 className="mt-2 text-4xl font-black tracking-tight">
            Mon profil
          </h1>

          <p className="mt-3 max-w-xl leading-7 text-gray-500">
            Présente-toi aux autres membres de KOLI et renseigne tes
            informations pour faciliter les échanges.
          </p>
        </div>

        {/* APERÇU DU PROFIL */}
        <div className="mb-7 overflow-hidden rounded-3xl border border-[#E5ECE6] bg-white shadow-sm">

          <div className="h-24 bg-gradient-to-r from-[#DDF5E5] to-[#BDEBCF]" />

          <div className="px-7 pb-7">

            <div className="-mt-12 flex flex-wrap items-end gap-5">

              <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-[#173B32] text-3xl font-black text-white shadow-sm">
                {initiales}
              </div>

              <div className="pb-2">
                <h2 className="text-xl font-black">
                  {prenom || nom
                    ? `${prenom} ${nom}`.trim()
                    : "Ton nom apparaîtra ici"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {ville || "Ta ville"}
                </p>
              </div>

            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <p className="text-sm font-semibold text-[#4C9877]">
                Présentation
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {description || "Ajoute une présentation pour permettre aux autres membres de mieux te connaître."}
              </p>
            </div>

          </div>
        </div>

        {/* FORMULAIRE */}
        <form
          onSubmit={enregistrerProfil}
          className="overflow-hidden rounded-3xl border border-[#E5ECE6] bg-white shadow-sm"
        >

          <div className="border-b border-gray-100 px-7 py-6">
            <h2 className="text-xl font-black">
              Informations personnelles
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Complète les informations de ton compte.
            </p>
          </div>

          <div className="space-y-7 p-7">

            {/* PRÉNOM ET NOM */}
            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Prénom
                </label>

                <input
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  className="w-full rounded-xl border border-[#DDE7DF] bg-[#FAFCFA] px-4 py-3.5 text-[#173B32] outline-none transition placeholder:text-gray-400 focus:border-[#75B992] focus:bg-white focus:ring-4 focus:ring-[#A7E5BF]/20"
                  placeholder="Ton prénom"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Nom
                </label>

                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="w-full rounded-xl border border-[#DDE7DF] bg-[#FAFCFA] px-4 py-3.5 text-[#173B32] outline-none transition placeholder:text-gray-400 focus:border-[#75B992] focus:bg-white focus:ring-4 focus:ring-[#A7E5BF]/20"
                  placeholder="Ton nom"
                />
              </div>

            </div>

            {/* TÉLÉPHONE ET VILLE */}
            <div className="grid gap-6 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Téléphone
                </label>

                <input
                  type="tel"
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  className="w-full rounded-xl border border-[#DDE7DF] bg-[#FAFCFA] px-4 py-3.5 text-[#173B32] outline-none transition placeholder:text-gray-400 focus:border-[#75B992] focus:bg-white focus:ring-4 focus:ring-[#A7E5BF]/20"
                  placeholder="06 00 00 00 00"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Ville
                </label>

                <input
                  type="text"
                  value={ville}
                  onChange={(e) => setVille(e.target.value)}
                  className="w-full rounded-xl border border-[#DDE7DF] bg-[#FAFCFA] px-4 py-3.5 text-[#173B32] outline-none transition placeholder:text-gray-400 focus:border-[#75B992] focus:bg-white focus:ring-4 focus:ring-[#A7E5BF]/20"
                  placeholder="Exemple : Lyon"
                />
              </div>

            </div>

            {/* DESCRIPTION */}
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label className="text-sm font-bold">
                  À propos de moi
                </label>

                <span className="text-xs text-gray-400">
                  {description.length}/500
                </span>
              </div>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                rows={5}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-[#DDE7DF] bg-[#FAFCFA] px-4 py-3.5 text-[#173B32] outline-none transition placeholder:text-gray-400 focus:border-[#75B992] focus:bg-white focus:ring-4 focus:ring-[#A7E5BF]/20"
                placeholder="Présente-toi, explique tes compétences, tes expériences et ce que tu peux proposer aux autres membres..."
              />

              <p className="mt-2 text-xs text-gray-400">
                Quelques phrases suffisent pour inspirer confiance aux autres membres.
              </p>
            </div>

          </div>

          {/* ENREGISTREMENT */}
          <div className="border-t border-gray-100 bg-[#FAFCFA] px-7 py-6">

            {message && (
              <div
                className={`mb-5 rounded-xl p-4 text-sm font-semibold ${
                  erreur
                    ? "bg-red-50 text-red-700"
                    : "bg-[#E8F5EC] text-[#28734B]"
                }`}
              >
                {message}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4">

              <p className="text-xs text-gray-400">
                Tes informations seront enregistrées sur ton compte.
              </p>

              <button
                type="submit"
                disabled={enregistrement}
                className="rounded-full bg-[#A7E5BF] px-8 py-3.5 font-bold text-[#173B32] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#8ED6AA] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enregistrement
                  ? "Enregistrement..."
                  : "Enregistrer mon profil →"}
              </button>

            </div>

          </div>

        </form>

      </section>

      {/* PIED DE PAGE */}
      <footer className="mt-10 bg-[#102D2A] px-5 py-8 text-center text-sm text-gray-300">

        <p className="text-2xl font-black text-white">
          KOLI<span className="text-[#A7E5BF]">.</span>
        </p>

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