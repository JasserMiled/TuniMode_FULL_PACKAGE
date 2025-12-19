"use client";

import AppHeader from "@/src/components/AppHeader";

export default function AboutPage() {
  return (
    <main className="bg-white min-h-screen">
      <AppHeader />

      <section className="bg-gradient-to-r from-[#E0F7FA] via-white to-[#E8F5E9] border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 py-12 space-y-4">
          <p className="text-sm font-semibold text-[#00A0B0] uppercase tracking-wide">
            Notre histoire
          </p>
          <h1 className="text-3xl font-bold text-neutral-900">
            La mode circulaire au cœur de TuniMode
          </h1>
          <p className="text-base text-neutral-700 max-w-3xl">
            TuniMode est une plateforme tunisienne dédiée à la seconde main. Nous aidons
            chacun à donner une nouvelle vie aux vêtements tout en favorisant un mode de
            consommation plus responsable, simple et sécurisé.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-12 space-y-10">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              title: "Acheter en confiance",
              description:
                "Parcourez des milliers d’articles vérifiés par notre communauté, avec des filtres précis pour trouver exactement ce qu’il vous faut.",
            },
            {
              title: "Vendre facilement",
              description:
                "Publiez vos annonces en quelques minutes, gérez vos conversations et vos commandes directement depuis votre compte.",
            },
            {
              title: "Réduire l’empreinte",
              description:
                "En donnant une seconde vie aux vêtements, vous participez activement à la réduction du gaspillage textile en Tunisie.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm space-y-3"
            >
              <h2 className="text-xl font-semibold text-neutral-900">{item.title}</h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                {item.description}
              </p>
            </article>
          ))}
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-8 space-y-4">
          <h2 className="text-2xl font-semibold text-neutral-900">Nos engagements</h2>
          <ul className="space-y-3 text-neutral-700 text-sm leading-relaxed">
            <li>
              <span className="font-semibold text-neutral-900">Simplicité :</span>{" "}
              une expérience fluide depuis la recherche jusqu’à la livraison.
            </li>
            <li>
              <span className="font-semibold text-neutral-900">Transparence :</span>{" "}
              des informations claires sur les articles, les vendeurs et les frais.
            </li>
            <li>
              <span className="font-semibold text-neutral-900">Sécurité :</span>{" "}
              des outils de messagerie et de suivi intégrés pour protéger chaque échange.
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
