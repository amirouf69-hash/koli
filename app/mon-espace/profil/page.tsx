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

  const [avatarUrl, setAvatarUrl] = useState("");
  const [couvertureUrl, setCouvertureUrl] = useState("");

  const [photoProfil, setPhotoProfil] = useState<File | null>(null);
  const [photoCouverture, setPhotoCouverture] = useState<File | null>(null);

  const [apercuProfil, setApercuProfil] = useState("");
  const [apercuCouverture, setApercuCouverture] = useState("");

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

        setAvatarUrl(data.avatar_url || "");
        setCouvertureUrl(data.photo_couverture_url || "");

        setApercuProfil(data.avatar_url || "");
        setApercuCouverture(data.photo_couverture_url || "");
      }

      setChargement(false);
    }

    chargerProfil();
  }, [router]);

  function choisirPhotoProfil(fichier: File | undefined) {
    if (!fichier) return;

    if (!fichier.type.startsWith("image/")) {
      setMessage("Choisis un fichier image valide.");
      setErreur(true);
      return;
    }

    if (fichier.size > 5 * 1024 * 1024) {
      setMessage("La photo ne doit pas dépasser 5 Mo.");
      setErreur(true);
      return;
    }

    setPhotoProfil(fichier);
    setApercuProfil(URL.createObjectURL(fichier));
    setMessage("");
    setErreur(false);
  }

  function choisirPhotoCouverture(fichier: File | undefined) {
    if (!fichier) return;

    if (!fichier.type.startsWith("image/")) {
      setMessage("Choisis un fichier image valide.");
      setErreur(true);
      return;
    }

    if (fichier.size > 5 * 1024 * 1024) {
      setMessage("La photo ne doit pas dépasser 5 Mo.");
      setErreur(true);
      return;
    }

    setPhotoCouverture(fichier);
    setApercuCouverture(URL.createObjectURL(fichier));
    setMessage("");
    setErreur(false);
  }

  async function envoyerPhoto(
    fichier: File,
    utilisateurId: string,
    type: "profil" | "couverture"
  ) {
    const extension =
      fichier.name.split(".").pop()?.toLowerCase() || "jpg";

    const nomFichier =
      `${utilisateurId}/${type}-${Date.now()}.${extension}`;

    const { error } = await supabase.storage
      .from("photos-profils")
      .upload(nomFichier, fichier, {
        contentType: fichier.type,
        upsert: false,
      });

    if (error) {
      throw error;
    }

    const { data } = supabase.storage
      .from("photos-profils")
      .getPublicUrl(nomFichier);

    return data.publicUrl;
  }

  async function enregistrerProfil(e: React.FormEvent) {
    e.preventDefault();

    setEnregistrement(true);
    setMessage("");
    setErreur(false);

    try {
      const { data: utilisateur, error: erreurUtilisateur } =
        await supabase.auth.getUser();

      if (erreurUtilisateur || !utilisateur.user) {
        router.push("/connexion");
        return;
      }

      const utilisateurId = utilisateur.user.id;

      let nouvellePhotoProfil = avatarUrl;
      let nouvelleCouverture = couvertureUrl;

      if (photoProfil) {
        nouvellePhotoProfil = await envoyerPhoto(
          photoProfil,
          utilisateurId,
          "profil"
        );
      }

      if (photoCouverture) {
        nouvelleCouverture = await envoyerPhoto(
          photoCouverture,
          utilisateurId,
          "couverture"
        );
      }

      const { error } = await supabase.from("profiles").upsert(
        {
          id: utilisateurId,
          prenom: prenom.trim(),
          nom: nom.trim(),
          telephone: telephone.trim(),
          ville: ville.trim(),
          description: description.trim(),
          avatar_url: nouvellePhotoProfil || null,
          photo_couverture_url: nouvelleCouverture || null,
        },
        { onConflict: "id" }
      );

      if (error) {
        throw error;
      }

      setAvatarUrl(nouvellePhotoProfil);
      setCouvertureUrl(nouvelleCouverture);

      setPhotoProfil(null);
      setPhotoCouverture(null);

      setMessage("Ton profil et tes photos ont bien été enregistrés !");
      setErreur(false);
    } catch (error) {
      console.error("Erreur d'enregistrement :", error);

      setMessage(
        "Une erreur est survenue. Vérifie le stockage des photos dans Supabase."
      );
      setErreur(true);
    } finally {
      setEnregistrement(false);
    }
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
            Personnalise ton profil comme une véritable boutique KOLI et
            présente-toi aux autres membres.
          </p>
        </div>

        {/* APERÇU DU PROFIL */}

        <div className="mb-7 overflow-hidden rounded-3xl border border-[#E5ECE6] bg-white shadow-sm">

          {/* PHOTO DE COUVERTURE */}

          <div className="relative h-56 overflow-hidden bg-gradient-to-br from-[#173B32] via-[#347A59] to-[#A7E5BF]">

            {!apercuCouverture && (
              <>
                <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/20" />

                <div className="absolute -right-2 -top-12 h-48 w-48 rounded-full border border-white/20" />

                <div className="absolute bottom-0 left-0 h-32 w-full bg-gradient-to-t from-black/10 to-transparent" />

                <span className="absolute bottom-8 left-8 text-4xl font-black tracking-widest text-white/20">
                  KOLI.
                </span>
              </>
            )}

            {apercuCouverture && (
              <img
                src={apercuCouverture}
                alt="Photo de couverture"
                className="h-full w-full object-cover"
              />
            )}

            <label className="absolute bottom-4 right-4 cursor-pointer rounded-full border border-white/50 bg-white/95 px-5 py-3 text-sm font-bold text-[#173B32] shadow-lg transition hover:bg-white">
              📷 Modifier la couverture

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  choisirPhotoCouverture(e.target.files?.[0])
                }
              />
            </label>

          </div>

          {/* INFORMATIONS DU PROFIL */}

          <div className="px-7 pb-8">

            <div className="flex flex-col items-center text-center sm:flex-row sm:items-end sm:text-left">

              {/* PHOTO DE PROFIL */}

              <div className="relative -mt-14 shrink-0">

                {apercuProfil ? (
                  <img
                    src={apercuProfil}
                    alt="Photo de profil"
                    className="h-28 w-28 rounded-3xl border-[5px] border-white bg-white object-cover shadow-lg"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-3xl border-[5px] border-white bg-[#173B32] text-3xl font-black text-white shadow-lg">
                    {initiales}
                  </div>
                )}

                <label className="absolute -bottom-2 -right-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#A7E5BF] text-lg shadow-md transition hover:bg-[#8ED6AA]">
                  📷

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      choisirPhotoProfil(e.target.files?.[0])
                    }
                  />
                </label>

              </div>

              {/* NOM ET VILLE */}

              <div className="mt-5 min-w-0 flex-1 sm:ml-6 sm:mt-0 sm:pb-2">

                <h2 className="break-words text-2xl font-black leading-tight text-[#173B32]">
                  {prenom || nom
                    ? `${prenom} ${nom}`.trim()
                    : "Ton nom apparaîtra ici"}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  📍 {ville || "Ta ville"}
                </p>

              </div>

            </div>

            {/* PRÉSENTATION */}

            <div className="mt-8 border-t border-gray-100 pt-6">

              <p className="text-sm font-bold text-[#4C9877]">
                Présentation
              </p>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-gray-600">
                {description ||
                  "Ajoute une présentation pour permettre aux autres membres de mieux te connaître."}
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
                Tes informations et tes photos seront enregistrées sur ton compte.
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