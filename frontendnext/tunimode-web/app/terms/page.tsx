"use client";

import { useState } from "react";
import AppHeader from "@/src/components/AppHeader";
import { TabItem, TabMenu } from "@/src/components/TabMenu";

type TermsTabKey = "generales" | "vendeurs" | "acheteurs";

const tabs: TabItem<TermsTabKey>[] = [
  { key: "generales", label: "Générales" },
  { key: "vendeurs", label: "Vendeurs" },
  { key: "acheteurs", label: "Acheteurs" },
];

const contentByTab: Record<
  TermsTabKey,
  {
    title: string;
    intro: string;
    sections: { title: string; items: string[] }[];
  }
> = {
  generales: {
    title: "Principes généraux",
    intro:
      "Les règles suivantes s'appliquent à tous les utilisateurs afin d'assurer une expérience sûre et transparente.",
    sections: [
      {
        title: "Comptes & sécurité",
        items: [
          "Utilisez des informations exactes pour créer votre compte.",
          "Protégez vos identifiants et évitez de partager vos accès.",
          "Signalez toute activité suspecte pour aider à sécuriser la plateforme.",
        ],
      },
      {
        title: "Annonces & contenu",
        items: [
          "Publiez uniquement des articles que vous possédez et décrivez-les honnêtement.",
          "Ajoutez des photos claires et évitez tout contenu trompeur ou offensant.",
          "Nous pouvons retirer une annonce qui ne respecte pas ces règles.",
        ],
      },
      {
        title: "Respect de la communauté",
        items: [
          "Communiquez avec courtoisie et respect entre acheteurs et vendeurs.",
          "Ne partagez pas de données personnelles sensibles dans les échanges.",
          "Le non-respect des règles peut entraîner la suspension du compte.",
        ],
      },
    ],
  },
  vendeurs: {
    title: "Obligations des vendeurs",
    intro:
      "Les vendeurs s'engagent à fournir des informations fiables et à honorer les transactions conclues sur TuniMode.",
    sections: [
      {
        title: "Qualité des annonces",
        items: [
          "Mentionnez l'état réel de l'article (neuf, très bon, bon, correct).",
          "Indiquez clairement le prix et les options de livraison disponibles.",
          "Supprimez ou mettez à jour l'annonce dès qu'un article est vendu.",
        ],
      },
      {
        title: "Traitement des commandes",
        items: [
          "Confirmez rapidement la disponibilité après une demande d'achat.",
          "Expédiez l'article dans les délais annoncés et partagez le suivi.",
          "Communiquez immédiatement en cas de problème de stock ou de retard.",
        ],
      },
    ],
  },
  acheteurs: {
    title: "Engagements des acheteurs",
    intro:
      "Les acheteurs sont invités à préparer leurs achats et à respecter les échanges avec les vendeurs.",
    sections: [
      {
        title: "Avant l'achat",
        items: [
          "Vérifiez la taille, l'état et les détails avant de confirmer.",
          "Posez vos questions via la messagerie pour éviter toute ambiguïté.",
          "Assurez-vous de disposer du moyen de paiement adéquat.",
        ],
      },
      {
        title: "Après l'achat",
        items: [
          "Confirmez la réception et l'état de l'article dès sa livraison.",
          "Respectez les délais de validation pour finaliser la transaction.",
          "Contactez le support en cas de litige ou de problème majeur.",
        ],
      },
    ],
  },
};

export default function TermsPage() {
  const [activeTab, setActiveTab] = useState<TermsTabKey>("generales");
  const content = contentByTab[activeTab];

  return (
    <main className="bg-white min-h-screen">
      <AppHeader />

      <section className="max-w-5xl mx-auto px-6 py-12 space-y-8">
        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#00A0B0] uppercase tracking-wide">
            Conditions générales d&apos;utilisation
          </p>
          <h1 className="text-3xl font-bold text-neutral-900">
            Conditions générales d&apos;utilisation
          </h1>
          <p className="text-base text-neutral-700 max-w-3xl">
            Retrouvez ici les règles qui encadrent l&apos;utilisation de TuniMode pour la
            communauté, les vendeurs et les acheteurs.
          </p>
        </div>

        <TabMenu<TermsTabKey> tabs={tabs} activeKey={activeTab} onChange={setActiveTab} />

        <div className="space-y-6">
          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">{content.title}</h2>
            <p className="text-sm text-neutral-700 leading-relaxed">{content.intro}</p>
          </div>

          <div className="space-y-6">
            {content.sections.map((section, index) => (
              <section
                key={section.title}
                className={`rounded-2xl border border-neutral-200 p-6 space-y-3 ${
                  index % 2 === 0 ? "bg-white shadow-sm" : "bg-neutral-50"
                }`}
              >
                <h3 className="text-lg font-semibold text-neutral-900">{section.title}</h3>
                <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-2">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-[#00A0B0] bg-[#E0F7FA] p-6 space-y-3">
          <h2 className="text-xl font-semibold text-neutral-900">Besoin d’aide ?</h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Notre équipe reste disponible pour répondre à vos questions et améliorer ces
            conditions avec vos retours. Contactez-nous via la page de contact ou la
            messagerie intégrée.
          </p>
        </div>
      </section>
    </main>
  );
}
