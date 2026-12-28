
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
    let actif = true;

    async function chargerConversations() {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getUser();

      const utilisateur = sessionData.user;

      if (sessionError || !utilisateur) {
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

      if (!actif) return;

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

      for (const [, messagesConversation] of groupes) {
        if (!actif) return;

        const dernier = messagesConversation[0];

        const autreUtilisateur =
          dernier.expediteur_id === utilisateur.id
            ? dernier.destinataire_id
            : dernier.expediteur_id;

        const { data: annonce } = await supabase
          .from("annonces")
          .select("id, titre")
          .eq("id", dernier.annonce_id)
          .maybeSingle();

        resultat.push({
          annonce: annonce ?? {
            id: dernier.annonce_id,
            titre: "Service supprimé",
          },
          autreUtilisateur,
          dernierMessage: dernier.contenu,
          date: dernier.created_at,
        });
      }

      if (!actif) return;

      resultat.sort(
        (a, b) =>
          new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setConversations(resultat);
      setChargement(false);
    }

    chargerConversations();

    return () => {
      actif = false;
    };
  }, []);

  if (chargement) {
    return (
      <main className="flex min-h-screen flex-col bg-[#F4F7F5]">
        <Navigation />
        <div className="flex flex-1 items-center justify-center">
          <p className="font-semibold text-[#173B32]">
            Chargement de ta messagerie...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F7F5]">
      <Navigation />

      <section className="mx-auto max-w-4xl px-5 py-12">
        <Link
          href="/mon-espace"
          className="font-semibold text-[#4C9877] hover:underline"
        >
          ← Retour à mon espace
        </Link>

        <div className="mb-9 mt-8">
          <p className="font-bold uppercase tracking-widest text-[#4C9877]">
            Espace personnel
          </p>

          <h1 className="mt-2 text-4xl font-black text-[#173B32]">
            Ma messagerie
          </h1>

          <p className="mt-3 text-gray-500">
            Retrouve toutes tes discussions avec les membres de KOLI.
          </p>
        </div>

        {erreur && (
          <div className="rounded-2xl bg-red-50 p-5 text-red-700">
            {erreur}
          </div>
        )}

        {!erreur && conversations.length === 0 && (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="text-6xl">💬</div>

            <h2 className="mt-6 text-2xl font-black text-[#173B32]">
              Aucune conversation
            </h2>

            <p className="mx-auto mt-3 max-w-md leading-7 text-gray-500">
              Tes discussions apparaîtront ici dès que tu commenceras à
              échanger avec un autre membre de KOLI.
            </p>

            <Link
              href="/services"
              className="mt-7 inline-block rounded-full bg-[#173B32] px-7 py-4 font-bold text-white transition hover:bg-[#285B49]"
            >
              Découvrir les services →
            </Link>
          </div>
        )}

        {!erreur && conversations.length > 0 && (
          <div className="space-y-4">
            <p className="mb-4 text-sm font-semibold text-gray-500">
              {conversations.length} conversation
              {conversations.length > 1 ? "s" : ""}
            </p>

            {conversations.map((conversation) => (
              <Link
                key={`${conversation.annonce.id}-${conversation.autreUtilisateur}`}
                href={`/mon-espace/messages/${conversation.annonce.id}?avec=${conversation.autreUtilisateur}`}
                className="group flex items-center gap-4 rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-2xl">
                  💬
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-black text-[#173B32] group-hover:text-[#4C9877]">
                    {conversation.annonce.titre}
                  </h2>

                  <p className="mt-1 truncate text-sm text-gray-500">
                    {conversation.dernierMessage}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {new Date(conversation.date).toLocaleString("fr-FR")}
                  </p>
                </div>

                <span className="text-xl font-bold text-[#4C9877] transition group-hover:translate-x-1">
                  →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <footer className="mt-10 bg-[#173B32] px-5 py-8 text-center text-sm text-gray-300">
        © 2026 KOLI · Les services entre particuliers.
      </footer>
    </main>
  );
}
