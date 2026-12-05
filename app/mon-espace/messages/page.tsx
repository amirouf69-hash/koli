
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Message = {
  id: string;
  annonce_id: string;
  expediteur_id: string;
  destinataire_id: string;
  contenu: string;
  created_at: string;
};

type Annonce = {
  id: string;
  titre: string;
};

type Conversation = {
  annonce: Annonce;
  autreUtilisateur: string;
  dernierMessage: string;
  date: string;
};

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    async function chargerConversations() {
      const { data: sessionData } = await supabase.auth.getUser();
      const utilisateur = sessionData.user;

      if (!utilisateur) {
        window.location.href = "/connexion";
        return;
      }

      const { data: messages, error } = await supabase
        .from("messages")
        .select("*")
        .or(
          `expediteur_id.eq.${utilisateur.id},destinataire_id.eq.${utilisateur.id}`
        )
        .order("created_at", { ascending: false });

      if (error) {
        setErreur("Impossible de charger les messages.");
        setChargement(false);
        return;
      }

      const liste = (messages ?? []) as Message[];
      const groupes = new Map<string, Message[]>();

      liste.forEach((message) => {
        const autreUtilisateur =
          message.expediteur_id === utilisateur.id
            ? message.destinataire_id
            : message.expediteur_id;

        const cle = `${message.annonce_id}-${autreUtilisateur}`;

        if (!groupes.has(cle)) {
          groupes.set(cle, []);
        }

        groupes.get(cle)!.push(message);
      });

      const resultat: Conversation[] = [];

      for (const [cle, messagesConversation] of groupes) {
        const premierMessage = messagesConversation[0];

        const { data: annonce } = await supabase
          .from("annonces")
          .select("id, titre")
          .eq("id", premierMessage.annonce_id)
          .maybeSingle();

        const autreUtilisateur =
          premierMessage.expediteur_id === utilisateur.id
            ? premierMessage.destinataire_id
            : premierMessage.expediteur_id;

        resultat.push({
          annonce: annonce ?? {
            id: premierMessage.annonce_id,
            titre: "Service supprimé",
          },
          autreUtilisateur,
          dernierMessage: premierMessage.contenu,
          date: premierMessage.created_at,
        });
      }

      setConversations(resultat);
      setChargement(false);
    }

    chargerConversations();
  }, []);

  if (chargement) {
    return <main className="p-10 text-center">Chargement des messages...</main>;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/mon-espace"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Retour à mon espace
        </Link>

        <h1 className="mb-2 mt-5 text-3xl font-bold text-gray-900">
          Ma messagerie
        </h1>

        <p className="mb-8 text-gray-600">
          Retrouvez ici vos discussions avec les membres de KOLI.
        </p>

        {erreur && (
          <p className="rounded-lg bg-red-100 p-4 text-red-700">{erreur}</p>
        )}

        {!erreur && conversations.length === 0 && (
          <div className="rounded-xl bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              Aucune conversation
            </h2>
            <p className="mt-2 text-gray-600">
              Vos discussions apparaîtront ici lorsque vous aurez échangé avec
              un autre membre.
            </p>
            <Link
              href="/services"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Découvrir les services
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {conversations.map((conversation) => (
            <Link
              key={`${conversation.annonce.id}-${conversation.autreUtilisateur}`}
              href={`/mon-espace/messages/${conversation.annonce.id}?avec=${conversation.autreUtilisateur}`}
              className="block rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <h2 className="font-bold text-gray-900">
                {conversation.annonce.titre}
              </h2>

              <p className="mt-2 text-sm text-gray-600">
                {conversation.dernierMessage}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                {new Date(conversation.date).toLocaleString("fr-FR")}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
