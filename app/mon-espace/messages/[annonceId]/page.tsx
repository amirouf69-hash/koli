
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Message = {
  id: string;
  annonce_id: string;
  expediteur_id: string;
  destinataire_id: string;
  contenu: string;
  created_at: string;
};

function Discussion() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const annonceId = params.annonceId as string;
  const autreUtilisateur = searchParams.get("avec");

  const [messages, setMessages] = useState<Message[]>([]);
  const [annonceTitre, setAnnonceTitre] = useState("");
  const [contenu, setContenu] = useState("");
  const [monId, setMonId] = useState("");
  const [chargement, setChargement] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const finMessages = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let actif = true;

    async function chargerDiscussion() {
      const { data: sessionData } = await supabase.auth.getUser();
      const utilisateur = sessionData.user;

      if (!utilisateur) {
        router.push("/connexion");
        return;
      }

      if (!autreUtilisateur || autreUtilisateur === utilisateur.id) {
        setErreur("Conversation invalide.");
        setChargement(false);
        return;
      }

      if (!actif) return;
      setMonId(utilisateur.id);

      const { data: annonce } = await supabase
        .from("annonces")
        .select("titre")
        .eq("id", annonceId)
        .maybeSingle();

      if (!actif) return;
      setAnnonceTitre(annonce?.titre ?? "Discussion");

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
        setErreur("Impossible de charger cette conversation.");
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

  useEffect(() => {
    finMessages.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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
      setErreur("Impossible d'envoyer le message. Réessaie.");
    } else {
      setMessages((anciens) => [...anciens, data as Message]);
      setContenu("");
    }

    setEnvoi(false);
  }

  if (chargement) {
    return <main className="p-10 text-center">Chargement de la discussion...</main>;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/mon-espace/messages"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Retour à ma messagerie
        </Link>

        <div className="mt-5 overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b p-5">
            <h1 className="text-xl font-bold text-gray-900">
              {annonceTitre}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Conversation KOLI
            </p>
          </div>

          <div className="flex min-h-80 flex-col gap-3 p-5">
            {erreur && (
              <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
                {erreur}
              </p>
            )}

            {messages.length === 0 && !erreur && (
              <p className="m-auto text-center text-gray-500">
                Aucun message pour le moment. Commence la discussion !
              </p>
            )}

            {messages.map((message) => {
              const monMessage = message.expediteur_id === monId;

              return (
                <div
                  key={message.id}
                  className={`flex ${monMessage ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      monMessage
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {message.contenu}
                    </p>
                    <p
                      className={`mt-2 text-right text-xs ${
                        monMessage ? "text-blue-100" : "text-gray-400"
                      }`}
                    >
                      {new Date(message.created_at).toLocaleTimeString(
                        "fr-FR",
                        { hour: "2-digit", minute: "2-digit" }
                      )}
                    </p>
                  </div>
                </div>
              );
            })}

            <div ref={finMessages} />
          </div>

          <form onSubmit={envoyerMessage} className="flex gap-2 border-t p-4">
            <input
              type="text"
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
              placeholder="Écris ton message..."
              maxLength={2000}
              className="min-w-0 flex-1 rounded-lg border border-gray-300 p-3 text-gray-900 outline-none focus:border-blue-500"
            />

            <button
              type="submit"
              disabled={!contenu.trim() || envoi}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {envoi ? "..." : "Envoyer"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function DiscussionPage() {
  return (
    <Suspense
      fallback={
        <main className="p-10 text-center">Chargement de la discussion...</main>
      }
    >
      <Discussion />
    </Suspense>
  );
}
