"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navigation from "@/app/composants/Navigation";

type Message = {
  id: string;
  annonce_id: string;
  expediteur_id: string;
  destinataire_id: string;
  contenu: string;
  created_at: string;
};

type Prestation = {
  id: string;
  annonce_id: string;
  client_id: string;
  travailleur_id: string;
  statut: "en_attente" | "terminee";
  demande_terminee_le: string | null;
  confirmee_le: string | null;
  created_at: string;
};

function Discussion() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const annonceId = params.annonceId as string;
  const autreUtilisateur = searchParams.get("avec");

  const [messages, setMessages] = useState<Message[]>([]);
  const [annonceTitre, setAnnonceTitre] = useState("Discussion");
  const [contenu, setContenu] = useState("");
  const [monId, setMonId] = useState("");

  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");

  const [travailleurId, setTravailleurId] = useState("");
  const [clientId, setClientId] = useState("");

  const [prestation, setPrestation] = useState<Prestation | null>(null);
  const [traitementPrestation, setTraitementPrestation] = useState(false);
  const [messagePrestation, setMessagePrestation] = useState("");
  const [erreurPrestation, setErreurPrestation] = useState("");

  const finMessages = useRef<HTMLDivElement>(null);

  // CHARGER LA PRESTATION
  async function actualiserPrestation(
    annonce: string,
    client: string,
    travailleur: string
  ) {
    const { data, error } = await supabase
      .from("prestations")
      .select("*")
      .eq("annonce_id", annonce)
      .eq("client_id", client)
      .eq("travailleur_id", travailleur)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      setErreurPrestation(
        "Impossible de charger les informations de la prestation."
      );
      return;
    }

    setPrestation(data as Prestation | null);
  }

  // CHARGER LA DISCUSSION
  useEffect(() => {
    let actif = true;

    async function chargerDiscussion() {
      const { data: sessionData, error: sessionErreur } =
        await supabase.auth.getUser();

      if (sessionErreur || !sessionData.user) {
        router.push("/connexion");
        return;
      }

      const utilisateur = sessionData.user;

      if (!autreUtilisateur || autreUtilisateur === utilisateur.id) {
        if (actif) {
          setErreur("Cette conversation est invalide.");
          setChargement(false);
        }
        return;
      }

      if (!actif) return;

      setMonId(utilisateur.id);

      // RÉCUPÉRER L'ANNONCE ET SON PROPRIÉTAIRE
      const { data: annonce, error: erreurAnnonce } = await supabase
        .from("annonces")
        .select("titre, user_id")
        .eq("id", annonceId)
        .maybeSingle();

      if (!actif) return;

      if (erreurAnnonce || !annonce) {
        setErreur("Impossible de retrouver cette annonce.");
        setChargement(false);
        return;
      }

      setAnnonceTitre(annonce.titre ?? "Discussion");

      // DÉTERMINER LE CLIENT ET LE TRAVAILLEUR
      const proprietaireId = annonce.user_id;

      if (proprietaireId) {
        const client =
          utilisateur.id === proprietaireId
            ? autreUtilisateur
            : utilisateur.id;

        setTravailleurId(proprietaireId);
        setClientId(client);

        await actualiserPrestation(
          annonceId,
          client,
          proprietaireId
        );
      }

      if (!actif) return;

      // CHARGER LES MESSAGES
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("annonce_id", annonceId)
        .or(
          `and(expediteur_id.eq.${utilisateur.id},destinataire_id.eq.${autreUtilisateur}),and(expediteur_id.eq.${autreUtilisateur},destinataire_id.eq.${utilisateur.id})`
        )
        .order("created_at", { ascending: true });

      if (!actif) return;

      if (error) {
        setErreur("Impossible de charger les messages.");
      } else {
        setMessages((data ?? []) as Message[]);
      }

      setChargement(false);
    }

    chargerDiscussion();

    return () => {
      actif = false;
    };
  }, [annonceId, autreUtilisateur, router]);

  // RÉCEPTION DES NOUVEAUX MESSAGES EN TEMPS RÉEL
  useEffect(() => {
    if (!monId || !autreUtilisateur || !annonceId) return;

    const canal = supabase
      .channel(`discussion-${annonceId}-${monId}-${autreUtilisateur}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `annonce_id=eq.${annonceId}`,
        },
        (payload) => {
          const nouveau = payload.new as Message;

          const concerneCetteDiscussion =
            (nouveau.expediteur_id === monId &&
              nouveau.destinataire_id === autreUtilisateur) ||
            (nouveau.expediteur_id === autreUtilisateur &&
              nouveau.destinataire_id === monId);

          if (concerneCetteDiscussion) {
            setMessages((anciens) => {
              if (anciens.some((message) => message.id === nouveau.id)) {
                return anciens;
              }

              return [...anciens, nouveau].sort(
                (a, b) =>
                  new Date(a.created_at).getTime() -
                  new Date(b.created_at).getTime()
              );
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, [annonceId, monId, autreUtilisateur]);

  // ALLER AUTOMATIQUEMENT AU DERNIER MESSAGE
  useEffect(() => {
    finMessages.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  // ENVOYER UN MESSAGE
  async function envoyerMessage(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const texte = contenu.trim();

    if (!texte || !monId || !autreUtilisateur || envoi) return;

    setEnvoi(true);
    setErreur("");

    const { data, error } = await supabase
      .from("messages")
      .insert({
        annonce_id: annonceId,
        expediteur_id: monId,
        destinataire_id: autreUtilisateur,
        contenu: texte,
      })
      .select()
      .single();

    if (error) {
      setErreur(
        "Impossible d'envoyer le message. Vérifie les autorisations."
      );
    } else {
      setMessages((anciens) => {
        if (anciens.some((message) => message.id === data.id)) {
          return anciens;
        }

        return [...anciens, data as Message];
      });

      setContenu("");
    }

    setEnvoi(false);
  }

  // DEMANDER LA CONFIRMATION DE FIN
  async function demanderFinPrestation() {
    if (!annonceId || !autreUtilisateur || traitementPrestation) return;

    setTraitementPrestation(true);
    setErreurPrestation("");
    setMessagePrestation("");

    const { error } = await supabase.rpc(
      "demander_fin_prestation",
      {
        p_annonce_id: annonceId,
        p_client_id: autreUtilisateur,
      }
    );

    if (error) {
      setErreurPrestation(
        error.message.includes("déjà")
          ? "Une demande est déjà en attente."
          : "Impossible d'envoyer la demande. Vérifie les autorisations."
      );
    } else {
      setMessagePrestation(
        "Ta demande de confirmation a bien été envoyée !"
      );

      await actualiserPrestation(
        annonceId,
        autreUtilisateur,
        monId
      );
    }

    setTraitementPrestation(false);
  }

  // CONFIRMER LA FIN DE PRESTATION
  async function confirmerFinPrestation() {
    if (!prestation || traitementPrestation) return;

    setTraitementPrestation(true);
    setErreurPrestation("");
    setMessagePrestation("");

    const { error } = await supabase.rpc(
      "confirmer_fin_prestation",
      {
        p_prestation_id: prestation.id,
      }
    );

    if (error) {
      setErreurPrestation(
        "Impossible de confirmer la fin de la prestation."
      );
    } else {
      setMessagePrestation(
        "La prestation est maintenant confirmée comme terminée !"
      );

      await actualiserPrestation(
        annonceId,
        clientId,
        travailleurId
      );
    }

    setTraitementPrestation(false);
  }

  if (chargement) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F8F5] text-[#173B32]">
        Chargement de ta discussion...
      </main>
    );
  }

  const estTravailleur = monId === travailleurId;

  return (
    <main className="min-h-screen bg-[#F5F8F5] text-[#173B32]">

      <Navigation />

      <div className="mx-auto max-w-4xl px-4 py-6">

        <Link
          href="/mon-espace/messages"
          className="text-sm font-semibold text-[#4C9877] hover:underline"
        >
          ← Retour à ma messagerie
        </Link>

        <section className="mt-5 overflow-hidden rounded-3xl border border-[#E1EAE2] bg-white shadow-sm">

          {/* EN-TÊTE DE LA DISCUSSION */}
          <div className="flex items-center gap-4 border-b border-[#E9EFEA] bg-[#173B32] p-5 text-white sm:p-6">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#A7E5BF] text-xl text-[#173B32]">
              💬
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold sm:text-xl">
                {annonceTitre}
              </h1>

              <p className="mt-1 text-sm text-[#C7E4D2]">
                Discussion KOLI
              </p>
            </div>

          </div>

          {/* SUIVI DE LA PRESTATION */}
          {travailleurId && clientId && (
            <div className="border-b border-[#E9EFEA] bg-white p-5 sm:p-6">

              <div className="mb-4 flex items-center gap-3">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F5EC] text-xl">
                  ⭐
                </div>

                <div>
                  <h2 className="font-bold text-[#173B32]">
                    Suivi de la prestation
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Confirme la fin du service pour permettre au client de laisser un avis.
                  </p>
                </div>

              </div>

              {prestation?.statut === "terminee" ? (

                <div className="rounded-2xl border border-[#BDEBCF] bg-[#EAF8EF] p-4">

                  <div className="flex items-center gap-2 font-bold text-[#28734B]">
                    <span>✓</span>
                    Prestation terminée
                  </div>

                  <p className="mt-2 text-sm text-[#347A59]">
                    La fin de cette prestation a été confirmée.
                  </p>

                  {estTravailleur ? (
                    <p className="mt-2 text-xs text-[#347A59]">
                      Le client peut maintenant évaluer ton service.
                    </p>
                  ) : (
                    <p className="mt-2 text-xs text-[#347A59]">
                      Tu pourras bientôt attribuer une note au travailleur.
                    </p>
                  )}

                </div>

              ) : prestation?.statut === "en_attente" ? (

                <div className="rounded-2xl border border-[#F2DFB2] bg-[#FFF9E9] p-4">

                  <div className="flex items-center gap-2 font-bold text-[#946B18]">
                    <span>⏳</span>
                    Confirmation en attente
                  </div>

                  {estTravailleur ? (

                    <p className="mt-2 text-sm text-[#946B18]">
                      Ta demande a été envoyée. Tu attends la confirmation du client.
                    </p>

                  ) : (

                    <>
                      <p className="mt-2 text-sm text-[#946B18]">
                        Le travailleur indique que la prestation est terminée.
                        Confirme uniquement si le service a bien été réalisé.
                      </p>

                      <button
                        type="button"
                        onClick={confirmerFinPrestation}
                        disabled={traitementPrestation}
                        className="mt-4 w-full rounded-xl bg-[#A7E5BF] px-5 py-3 text-sm font-bold text-[#173B32] transition hover:bg-[#8ED8AB] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {traitementPrestation
                          ? "Confirmation..."
                          : "Confirmer la fin de la prestation"}
                      </button>
                    </>
                  )}

                </div>

              ) : estTravailleur ? (

                <div className="rounded-2xl border border-[#E1EAE2] bg-[#F8FAF8] p-4">

                  <p className="text-sm leading-6 text-gray-600">
                    Lorsque tu as terminé le service, tu peux demander au client de confirmer la fin de la prestation.
                  </p>

                  <button
                    type="button"
                    onClick={demanderFinPrestation}
                    disabled={traitementPrestation}
                    className="mt-4 w-full rounded-xl bg-[#A7E5BF] px-5 py-3 text-sm font-bold text-[#173B32] shadow-sm transition hover:bg-[#8ED8AB] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    {traitementPrestation
                      ? "Envoi de la demande..."
                      : "Demander la confirmation de fin"}
                  </button>

                </div>

              ) : (

                <div className="rounded-2xl border border-[#E1EAE2] bg-[#F8FAF8] p-4">

                  <p className="text-sm text-gray-600">
                    Tu pourras confirmer la fin de la prestation lorsque le travailleur aura envoyé sa demande.
                  </p>

                </div>

              )}

              {messagePrestation && (
                <div className="mt-3 rounded-xl bg-[#E8F5EC] p-3 text-sm font-semibold text-[#28734B]">
                  {messagePrestation}
                </div>
              )}

              {erreurPrestation && (
                <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                  {erreurPrestation}
                </div>
              )}

              {prestation?.statut === "en_attente" && (
                <button
                  type="button"
                  onClick={() =>
                    actualiserPrestation(
                      annonceId,
                      clientId,
                      travailleurId
                    )
                  }
                  className="mt-3 text-xs font-semibold text-[#4C9877] hover:underline"
                >
                  Actualiser le statut
                </button>
              )}

            </div>
          )}

          {/* ZONE DES MESSAGES */}
          <div className="flex min-h-[420px] max-h-[65vh] flex-col gap-4 overflow-y-auto bg-[#F8FAF8] p-4 sm:p-6">

            {erreur && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {erreur}
              </div>
            )}

            {messages.length === 0 && !erreur && (
              <div className="m-auto max-w-sm py-12 text-center">

                <div className="mb-4 text-5xl">
                  👋
                </div>

                <h2 className="text-lg font-bold">
                  Commence la discussion !
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Envoie ton premier message pour échanger avec cette personne.
                </p>

              </div>
            )}

            {messages.map((message) => {
              const monMessage = message.expediteur_id === monId;

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    monMessage ? "justify-end" : "justify-start"
                  }`}
                >

                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${
                      monMessage
                        ? "rounded-br-md bg-[#173B32] text-white"
                        : "rounded-bl-md border border-[#E3EAE4] bg-white text-[#173B32]"
                    }`}
                  >

                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {message.contenu}
                    </p>

                    <p
                      className={`mt-2 text-right text-xs ${
                        monMessage
                          ? "text-[#B9DCC8]"
                          : "text-gray-400"
                      }`}
                    >
                      {new Date(message.created_at).toLocaleTimeString(
                        "fr-FR",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </p>

                  </div>

                </div>
              );
            })}

            <div ref={finMessages} />

          </div>

          {/* ENVOI D'UN MESSAGE */}
          <form
            onSubmit={envoyerMessage}
            className="flex items-center gap-2 border-t border-[#E9EFEA] bg-white p-3 sm:gap-3 sm:p-5"
          >

            <input
              type="text"
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              placeholder="Écris ton message..."
              maxLength={2000}
              className="min-w-0 flex-1 rounded-full border border-[#DCE8DF] bg-[#F8FAF8] px-5 py-3 text-sm text-[#173B32] outline-none transition focus:border-[#4C9877] focus:ring-2 focus:ring-[#A7E5BF]"
            />

            <button
              type="submit"
              disabled={!contenu.trim() || envoi}
              className="shrink-0 rounded-full bg-[#A7E5BF] px-5 py-3 text-sm font-bold text-[#173B32] transition hover:bg-[#8DD8AB] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {envoi ? "..." : "Envoyer →"}
            </button>

          </form>

        </section>

        <p className="mt-5 text-center text-xs text-gray-400">
          KOLI — Les services entre particuliers.
        </p>

      </div>
    </main>
  );
}

export default function DiscussionPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F5F8F5] text-[#173B32]">
          Chargement de ta discussion...
        </main>
      }
    >
      <Discussion />
    </Suspense>
  );
}