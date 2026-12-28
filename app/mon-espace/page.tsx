"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navigation from "@/app/composants/Navigation";

export default function MonEspace() {
  const router = useRouter();

  const [chargement, setChargement] = useState(true);
  const [email, setEmail] = useState("");
  const [prenom, setPrenom] = useState("");
  const [nom, setNom] = useState("");
  const [ville, setVille] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [nombreAnnonces, setNombreAnnonces] = useState(0);
  const [nombrePrestations, setNombrePrestations] = useState(0);
  const [nombreAvis, setNombreAvis] = useState(0);
  const [noteMoyenne, setNoteMoyenne] = useState(0);

  const [deconnexionEnCours, setDeconnexionEnCours] = useState(false);

  useEffect(() => {
    async function chargerEspace() {
      const { data: session, error: erreurSession } =
        await supabase.auth.getUser();

      if (erreurSession || !session.user) {
        router.push("/connexion");
        return;
      }

      const utilisateur = session.user;

      setEmail(utilisateur.email || "");

      const [
        resultatProfil,
        resultatAnnonces,
        resultatPrestations,
        resultatAvis,
      ] = await Promise.all([
        supabase
          .from("profiles")
          .select("prenom, nom, ville, avatar_url")
          .eq("id", utilisateur.id)
          .maybeSingle(),

        supabase
          .from("annonces")
          .select("id", { count: "exact", head: true })
          .eq("user_id", utilisateur.id),

        supabase
          .from("prestations")
          .select("id", { count: "exact", head: true })
          .or(
            `client_id.eq.${utilisateur.id},travailleur_id.eq.${utilisateur.id}`
          ),

        supabase
          .from("avis")
          .select("note")
          .eq("travailleur_id", utilisateur.id),
      ]);

      if (resultatProfil.data) {
        setPrenom(resultatProfil.data.prenom || "");
        setNom(resultatProfil.data.nom || "");
        setVille(resultatProfil.data.ville || "");
        setAvatarUrl(resultatProfil.data.avatar_url || "");
      }

      setNombreAnnonces(resultatAnnonces.count || 0);
      setNombrePrestations(resultatPrestations.count || 0);

      if (resultatAvis.data) {
        const avis = resultatAvis.data;
        setNombreAvis(avis.length);

        if (avis.length > 0) {
          const total = avis.reduce(
            (somme, element) => somme + element.note,
            0
          );

          setNoteMoyenne(total / avis.length);
        }
      }

      setChargement(false);
    }

    chargerEspace();
  }, [router]);

  async function deconnexion() {
    setDeconnexionEnCours(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setDeconnexionEnCours(false);
      return;
    }

    router.push("/connexion");
  }

  if (chargement) {
    return (
      <main className="flex min-h-screen flex-col bg-[#F3F8F4]">
        <Navigation />

        <div className="flex flex-1 items-center justify-center">
          <p className="text-sm font-medium text-[#557568]">
            Chargement de ton espace...
          </p>
        </div>
      </main>
    );
  }

  const initiales =
    `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase() || "K";

  const icone = (nomIcone: string, taille = 21) => {
    const proprietes = {
      width: taille,
      height: taille,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.7,
      strokeLinecap: "round" as const,
      strokeLinejoin: "round" as const,
    };

    switch (nomIcone) {
      case "annonces":
        return (
          <svg {...proprietes}>
            <rect x="4" y="4" width="16" height="16" rx="3" />
            <path d="M8 9h8M8 13h8M8 17h4" />
          </svg>
        );

      case "messages":
        return (
          <svg {...proprietes}>
            <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
          </svg>
        );

      case "prestations":
        return (
          <svg {...proprietes}>
            <path d="M8 12l2.5 2.5L16 9" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        );

      case "avis":
        return (
          <svg {...proprietes}>
            <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z" />
          </svg>
        );

      case "profil":
        return (
          <svg {...proprietes}>
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21a7 7 0 0 1 14 0" />
          </svg>
        );

      case "boutique":
        return (
          <svg {...proprietes}>
            <path d="M3 10h18l-1.5-6h-15L3 10z" />
            <path d="M5 10v10h14V10M9 20v-6h6v6" />
            <path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
          </svg>
        );

      case "reglages":
        return (
          <svg {...proprietes}>
            <circle cx="12" cy="12" r="3" />
            <path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9z" />
          </svg>
        );

      case "securite":
        return (
          <svg {...proprietes}>
            <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        );

      case "aide":
        return (
          <svg {...proprietes}>
            <circle cx="12" cy="12" r="9" />
            <path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.8c-1.1 1.1-1.9 1.3-1.9 3" />
            <path d="M12 17.5v.1" />
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,#E8F4EC_0%,#F2F8F3_38%,#F8FAF8_100%)] text-[#173B32]">

      <Navigation />

      <section className="mx-auto max-w-5xl px-5 py-10 sm:py-12">

        {/* EN-TÊTE */}

        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#62977A]">
            ESPACE PERSONNEL
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Bonjour{prenom ? ` ${prenom}` : ""} !
          </h1>

          <p className="mt-2 text-sm text-[#78877E]">
            Retrouvez toute votre activité au même endroit.
          </p>
        </div>

        {/* PROFIL */}

        <Link
          href="/mon-espace/profil"
          className="group mb-7 flex items-center gap-4 rounded-3xl border border-[#E1EBE3] bg-white/90 p-5 shadow-[0_3px_15px_rgba(30,70,45,0.04)] transition hover:border-[#C8DDCE] hover:shadow-md sm:p-6"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Photo de profil"
              className="h-16 w-16 shrink-0 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E4F2E8] text-xl font-semibold text-[#347A59]">
              {initiales}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-lg font-semibold">
              {prenom || nom
                ? `${prenom} ${nom}`.trim()
                : "Mon compte"}
            </h2>

            <p className="mt-1 truncate text-sm text-[#849087]">
              {email}
            </p>

            {ville && (
              <p className="mt-1 text-xs text-[#849087]">
                {ville}
              </p>
            )}

            <div className="mt-2 flex items-center gap-1.5 text-sm">
              <span className="text-[#D9A441]">★</span>
              <span className="font-semibold">
                {noteMoyenne > 0
                  ? noteMoyenne.toFixed(1) + "/5"
                  : "Nouveau membre"}
              </span>
              <span className="text-xs text-[#929D95]">
                · {nombreAvis} avis
              </span>
            </div>
          </div>

          <span className="text-xl text-[#A5B0A8] transition group-hover:translate-x-1">
            →
          </span>
        </Link>

        {/* PORTEFEUILLE */}

        <div className="mb-9 overflow-hidden rounded-3xl bg-[#124638] text-white shadow-[0_8px_24px_rgba(18,70,56,0.13)]">

          <div className="p-6 sm:p-8">

            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#B9D9C6]">
                  PORTEFEUILLE KOLI
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                  Mes gains
                </h2>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                <svg
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <rect x="2" y="5" width="20" height="15" rx="3" />
                  <path d="M2 9h20M16 15h2" />
                  <path d="M6 5V3h12v2" />
                </svg>
              </div>
            </div>

            <div className="mt-7">
              <p className="text-sm text-[#B9D9C6]">
                Solde disponible
              </p>

              <p className="mt-2 text-4xl font-semibold tracking-tight">
                --,-- €
              </p>

              <p className="mt-2 text-xs text-[#B9D9C6]">
                Le portefeuille sera activé avec les paiements KOLI.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">

              <div className="rounded-xl bg-[#A7E5BF] p-4 text-center text-[#173B32]">
                <p className="text-sm font-semibold">
                  Retirer mon argent
                </p>
                <p className="mt-1 text-xs text-[#52715E]">
                  Bientôt disponible
                </p>
              </div>

              <div className="rounded-xl border border-white/20 p-4 text-center">
                <p className="text-sm font-semibold">
                  Mes transactions
                </p>
                <p className="mt-1 text-xs text-[#B9D9C6]">
                  Bientôt disponible
                </p>
              </div>

            </div>

          </div>

          <div className="flex items-center justify-between border-t border-white/10 bg-black/10 px-6 py-4 text-xs">
            <span className="text-[#B9D9C6]">
              Argent en attente
            </span>

            <span className="font-semibold">
              Bientôt disponible
            </span>
          </div>

        </div>

        {/* MON ACTIVITÉ */}

        <div className="mb-5">
          <h2 className="text-xl font-semibold tracking-tight">
            Mon activité
          </h2>

          <p className="mt-1 text-sm text-[#849087]">
            Consultez et gérez votre activité.
          </p>
        </div>

        <div className="mb-9 grid gap-3 sm:grid-cols-2">

          {[
            {
              titre: "Mes annonces",
              description: "Gérer mes services publiés",
              nombre: nombreAnnonces,
              icone: "annonces",
              lien: "/mon-espace/annonces",
            },
            {
              titre: "Mes messages",
              description: "Retrouver mes conversations",
              nombre: null,
              icone: "messages",
              lien: "/mon-espace/messages",
            },
            {
              titre: "Mes prestations",
              description: "Suivre mes prestations",
              nombre: nombrePrestations,
              icone: "prestations",
              lien: null,
            },
            {
              titre: "Mes évaluations",
              description: "Consulter mes avis reçus",
              nombre: nombreAvis,
              icone: "avis",
              lien: "/mon-espace/profil",
            },
          ].map((item) => {
            const contenu = (
              <>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F2E9] text-[#347A59]">
                  {icone(item.icone)}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">
                    {item.titre}
                  </h3>

                  <p className="mt-1 text-xs text-[#89958D]">
                    {item.description}
                  </p>
                </div>

                {item.nombre !== null && (
                  <span className="text-xl font-semibold tabular-nums">
                    {item.nombre}
                  </span>
                )}

                <span className="text-lg text-[#A5B0A8]">›</span>
              </>
            );

            return item.lien ? (
              <Link
                key={item.titre}
                href={item.lien}
                className="flex items-center gap-4 rounded-2xl border border-[#E1EBE3] bg-white/90 p-5 shadow-[0_3px_12px_rgba(30,70,45,0.03)] transition hover:-translate-y-0.5 hover:border-[#C8DDCE] hover:shadow-md"
              >
                {contenu}
              </Link>
            ) : (
              <div
                key={item.titre}
                className="flex items-center gap-4 rounded-2xl border border-[#E1EBE3] bg-white/90 p-5 shadow-[0_3px_12px_rgba(30,70,45,0.03)]"
              >
                {contenu}
              </div>
            );
          })}

        </div>

        {/* MON COMPTE */}

        <div className="mb-5">
          <h2 className="text-xl font-semibold tracking-tight">
            Mon compte
          </h2>

          <p className="mt-1 text-sm text-[#849087]">
            Gérez vos informations personnelles.
          </p>
        </div>

        <div className="mb-9 overflow-hidden rounded-3xl border border-[#E1EBE3] bg-white/90 shadow-[0_3px_15px_rgba(30,70,45,0.04)]">

          <Link
            href="/mon-espace/profil"
            className="flex items-center gap-4 border-b border-[#EDF1ED] p-5 transition hover:bg-[#F6FAF7]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2E9] text-[#347A59]">
              {icone("profil")}
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-semibold">Mon profil</h3>
              <p className="mt-1 text-xs text-[#89958D]">
                Photo, présentation et coordonnées
              </p>
            </div>

            <span className="text-lg text-[#A5B0A8]">›</span>
          </Link>

          <Link
            href="/mon-espace/profil"
            className="flex items-center gap-4 border-b border-[#EDF1ED] p-5 transition hover:bg-[#F6FAF7]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2E9] text-[#347A59]">
              {icone("boutique")}
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-semibold">Mon profil public</h3>
              <p className="mt-1 text-xs text-[#89958D]">
                Présentation visible par les autres membres
              </p>
            </div>

            <span className="text-lg text-[#A5B0A8]">›</span>
          </Link>

          <div className="flex items-center gap-4 border-b border-[#EDF1ED] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2E9] text-[#347A59]">
              {icone("reglages")}
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-semibold">Paramètres</h3>
              <p className="mt-1 text-xs text-[#89958D]">
                Bientôt disponible
              </p>
            </div>

            <span className="text-lg text-[#A5B0A8]">›</span>
          </div>

          <div className="flex items-center gap-4 border-b border-[#EDF1ED] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2E9] text-[#347A59]">
              {icone("securite")}
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-semibold">Sécurité</h3>
              <p className="mt-1 text-xs text-[#89958D]">
                Protection de ton compte
              </p>
            </div>

            <span className="text-lg text-[#A5B0A8]">›</span>
          </div>

          <div className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F2E9] text-[#347A59]">
              {icone("aide")}
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-semibold">Aide et assistance</h3>
              <p className="mt-1 text-xs text-[#89958D]">
                Une question ? Nous sommes là pour vous aider.
              </p>
            </div>

            <span className="text-lg text-[#A5B0A8]">›</span>
          </div>

        </div>

        {/* DÉCONNEXION */}

        <button
          type="button"
          onClick={deconnexion}
          disabled={deconnexionEnCours}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border border-[#F3D9DC] bg-[#FCEAEC] p-5 text-center text-[#D83F52] transition hover:bg-[#F9DFE3] disabled:opacity-50"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 17l5-5-5-5M15 12H3" />
            <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
          </svg>

          <span className="text-sm font-semibold">
            {deconnexionEnCours
              ? "Déconnexion..."
              : "Se déconnecter"}
          </span>
        </button>

      </section>

    </main>
  );
}