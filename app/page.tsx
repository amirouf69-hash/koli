
"use client";

import { useMemo, useState } from "react";

const categories = [
  { name: "Tous", icon: "✨" },
  { name: "Bricolage", icon: "🛠️" },
  { name: "Ménage", icon: "🧹" },
  { name: "Jardinage", icon: "🌳" },
  { name: "Déménagement", icon: "📦" },
  { name: "Informatique", icon: "💻" },
  { name: "Animaux", icon: "🐶" },
];

const services = [
  {
    title: "Montage de meubles",
    category: "Bricolage",
    icon: "🪑",
    description: "Besoin d'aide pour monter vos meubles ?",
    price: "À partir de 25 €",
  },
  {
    title: "Petits travaux",
    category: "Bricolage",
    icon: "🔧",
    description: "Réparations et petits travaux à domicile.",
    price: "À partir de 20 €",
  },
  {
    title: "Ménage à domicile",
    category: "Ménage",
    icon: "🧽",
    description: "Retrouvez un logement propre et agréable.",
    price: "À partir de 18 €",
  },
  {
    title: "Entretien du jardin",
    category: "Jardinage",
    icon: "🌿",
    description: "Tonte, désherbage et entretien extérieur.",
    price: "À partir de 20 €",
  },
  {
    title: "Aide au déménagement",
    category: "Déménagement",
    icon: "🚚",
    description: "Un coup de main pour déplacer vos affaires.",
    price: "À partir de 25 €",
  },
  {
    title: "Aide informatique",
    category: "Informatique",
    icon: "🖥️",
    description: "Installation, dépannage et assistance.",
    price: "À partir de 20 €",
  },
  {
    title: "Garde d'animaux",
    category: "Animaux",
    icon: "🐾",
    description: "Faites garder vos animaux en toute tranquillité.",
    price: "À partir de 15 €",
  },
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tous");

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesCategory =
        selectedCategory === "Tous" ||
        service.category === selectedCategory;

      const matchesSearch =
        service.title.toLowerCase().includes(search.toLowerCase()) ||
        service.description.toLowerCase().includes(search.toLowerCase()) ||
        service.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  return (
    <main className="min-h-screen bg-[#F5F7F5] text-[#192B25]">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="#" className="text-3xl font-black tracking-tight text-[#28634E]">
            KOLI<span className="text-[#D2F2DF]">.</span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            <a href="#services" className="text-sm font-medium hover:text-[#28634E]">
              Les services
            </a>
            <a href="#fonctionnement" className="text-sm font-medium hover:text-[#28634E]">
              Comment ça marche ?
            </a>
            <a href="#devenir-prestataire" className="text-sm font-medium hover:text-[#28634E]">
              Devenir prestataire
            </a>
          </div>

          <a
            href="#services"
            className="rounded-full bg-[#28634E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#102D2A]"
          >
            Trouver de l'aide
          </a>
        </nav>
      </header>

      {/* ACCUEIL */}
      <section className="relative overflow-hidden bg-[#102D2A] px-6 py-24 text-white md:py-32">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#28634E] opacity-40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#28634E] opacity-30 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="mb-7 inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm text-[#D2F2DF]">
            ✨ Les services du quotidien, simplifiés
          </span>

          <h1 className="text-5xl font-black leading-tight tracking-tight md:text-7xl">
            Un coup de main,
            <br />
            <span className="text-[#A7E5BF]">près de chez vous.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-gray-300">
            Trouvez facilement une personne pour vous aider.
            Bricolage, ménage, jardinage et bien plus encore.
          </p>

          <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setSelectedCategory("Tous");
              }}
              placeholder="Quel service recherchez-vous ?"
              className="min-w-0 flex-1 rounded-xl px-4 py-4 text-base text-[#192B25] outline-none placeholder:text-gray-400"
            />

            <a
              href="#services"
              className="rounded-xl bg-[#28634E] px-8 py-4 text-center font-bold text-white transition hover:bg-[#102D2A]"
            >
              Rechercher →
            </a>
          </div>

          <p className="mt-5 text-sm text-gray-400">
            Simple • Local • Pratique
          </p>
        </div>
      </section>

      {/* CATÉGORIES ET SERVICES */}
      <section id="services" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#28634E]">
            Nos catégories
          </p>

          <h2 className="text-3xl font-black md:text-4xl">
            De quoi avez-vous besoin ?
          </h2>

          <p className="mt-3 text-gray-500">
            Choisissez une catégorie pour découvrir les services disponibles.
          </p>
        </div>

        <div className="mb-12 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category.name}
              onClick={() => setSelectedCategory(category.name)}
              className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${
                selectedCategory === category.name
                  ? "border-[#28634E] bg-[#28634E] text-white"
                  : "border-gray-200 bg-white text-[#192B25] hover:border-[#28634E]"
              }`}
            >
              {category.icon} {category.name}
            </button>
          ))}
        </div>

        <div className="mb-8 flex items-center justify-between">
          <h3 className="text-xl font-bold">Les services disponibles</h3>

          <span className="text-sm text-gray-500">
            {filteredServices.length} résultat(s)
          </span>
        </div>

        {filteredServices.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <article
                key={service.title}
                className="group rounded-3xl border border-gray-100 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D2F2DF] text-3xl">
                  {service.icon}
                </div>

                <span className="text-xs font-bold uppercase tracking-wider text-[#28634E]">
                  {service.category}
                </span>

                <h3 className="mt-3 text-xl font-bold">
                  {service.title}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-gray-500">
                  {service.description}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                  <span className="font-bold text-[#28634E]">
                    {service.price}
                  </span>

                  <a
                    href="#devenir-prestataire"
                    className="font-bold text-sm text-[#28634E] hover:underline"
                  >
                    En savoir plus →
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-12 text-center">
            <p className="text-4xl">🔎</p>

            <h3 className="mt-4 text-xl font-bold">
              Aucun service trouvé
            </h3>

            <p className="mt-2 text-gray-500">
              Essayez une autre recherche ou une autre catégorie.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("Tous");
              }}
              className="mt-6 rounded-full bg-[#28634E] px-6 py-3 font-bold text-white"
            >
              Réinitialiser
            </button>
          </div>
        )}
      </section>

      {/* FONCTIONNEMENT */}
      <section id="fonctionnement" className="bg-white px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#28634E]">
              Comment ça marche ?
            </p>

            <h2 className="text-3xl font-black md:text-4xl">
              Trouver de l'aide n'a jamais été aussi simple.
            </h2>
          </div>

          <div className="grid gap-10 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: "🔍",
                title: "Recherchez",
                description: "Choisissez le service dont vous avez besoin.",
              },
              {
                number: "02",
                icon: "🤝",
                title: "Trouvez",
                description: "Découvrez les personnes qui peuvent vous aider.",
              },
              {
                number: "03",
                icon: "⭐",
                title: "Profitez",
                description: "Organisez votre prestation simplement.",
              },
            ].map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#D2F2DF] text-4xl">
                  {step.icon}
                </div>

                <p className="text-sm font-black text-[#28634E]">
                  ÉTAPE {step.number}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {step.title}
                </h3>

                <p className="mx-auto mt-3 max-w-xs leading-7 text-gray-500">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEVENIR PRESTATAIRE */}
      <section id="devenir-prestataire" className="px-6 py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-10 rounded-[2rem] bg-[#102D2A] p-10 text-white md:flex-row md:p-16">
          <div className="max-w-xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-widest text-[#A7E5BF]">
              Rejoignez KOLI
            </p>

            <h2 className="text-3xl font-black md:text-4xl">
              Vous proposez des services ?
            </h2>

            <p className="mt-5 leading-7 text-gray-300">
              Mettez vos compétences en avant et trouvez de nouvelles
              opportunités près de chez vous.
            </p>
          </div>

          <a
            href="/mon-espace/annonces/nouvelle"
            className="shrink-0 rounded-full bg-[#A7E5BF] px-8 py-4 font-bold text-[#102D2A] transition hover:bg-white"
          >
            Devenir prestataire →
          </a>
        </div>
      </section>

      {/* PIED DE PAGE */}
      <footer className="bg-[#102D2A] px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">
          <div>
            <p className="text-3xl font-black">KOLI.</p>

            <p className="mt-2 text-sm text-gray-400">
              Un coup de main, près de chez vous.
            </p>
          </div>

          <p className="text-sm text-gray-400">
            © 2026 KOLI. Tous droits réservés.
          </p>
        </div>
      </footer>
    </main>
  );
}