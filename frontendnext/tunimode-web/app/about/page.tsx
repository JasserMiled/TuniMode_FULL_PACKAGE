"use client";

import AppHeader from "@/src/components/AppHeader";

export default function AboutPage() {
  return (
    <main className="bg-white min-h-screen">
      <AppHeader />

      {/* HERO */}
      <section className="bg-gradient-to-r from-[#F6ECEE] via-white to-[#F9F3F4] border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 py-12 space-y-4">
          <p className="text-sm font-semibold text-[#7A1E2D] uppercase tracking-wide">
            À propos de Vetrina
          </p>

          <h1 className="text-3xl font-bold text-neutral-900">
            La marketplace pensée pour connecter vendeurs et clients en Tunisie
          </h1>

          <p className="text-base text-neutral-700 max-w-3xl leading-relaxed">
            Vetrina est une marketplace nationale qui met en relation des vendeurs
            professionnels et des clients partout en Tunisie.  
            La plateforme propose des produits variés, un parcours d’achat fluide
            et un suivi de commande clair, afin d’offrir une expérience fiable et
            transparente à chaque étape.
          </p>
        </div>
      </section>

      {/* CONTENT */}
      <section className="max-w-5xl mx-auto px-6 py-12 space-y-12">
        {/* FEATURES */}
        <div className="grid gap-8 md:grid-cols-3">
          <article className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">
              Acheter simplement
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">
              Accédez à une large sélection de produits proposés par des vendeurs
              à travers toute la Tunisie, avec une expérience d’achat claire,
              rapide et intuitive.
            </p>
          </article>

          <article className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">
              Suivi de commande détaillé
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">
              Suivez votre commande étape par étape grâce à un workflow simple
              et lisible : confirmation, préparation, expédition et livraison.
            </p>
          </article>

          <article className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">
              Outils dédiés aux vendeurs
            </h2>
            <p className="text-sm text-neutral-700 leading-relaxed">
              Tableau de bord, visualisation des performances et gestion des
              commandes pour accompagner les vendeurs dans le développement
              de leur activité.
            </p>
          </article>
        </div>

        {/* ADN */}
        <div className="rounded-3xl border border-neutral-200 bg-[#FAF6F7] p-8 space-y-4">
          <h2 className="text-2xl font-semibold text-neutral-900">
            L’ADN de Vetrina
          </h2>

          <ul className="space-y-3 text-sm text-neutral-700 leading-relaxed">
            <li>
              <span className="font-semibold text-neutral-900">
                Une marketplace nationale :
              </span>{" "}
              des vendeurs présents sur l’ensemble du territoire tunisien.
            </li>
            <li>
              <span className="font-semibold text-neutral-900">
                Des produits variés :
              </span>{" "}
              une diversité de catégories pour répondre aux besoins du quotidien.
            </li>
            <li>
              <span className="font-semibold text-neutral-900">
                Un parcours clair :
              </span>{" "}
              une expérience structurée, de la recherche jusqu’à la livraison.
            </li>
            <li>
              <span className="font-semibold text-neutral-900">
                Des outils de pilotage :
              </span>{" "}
              statistiques, performances et suivi pour les vendeurs professionnels.
            </li>
            <li>
              <span className="font-semibold text-neutral-900">
                Des avantages pour les clients :
              </span>{" "}
              promotions, offres et fonctionnalités pensées pour faciliter l’achat.
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
