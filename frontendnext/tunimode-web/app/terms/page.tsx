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
    title: "CONDITIONS GÉNÉRALES D’UTILISATION (CGU) – VETRINA.TN",
    intro: "Dernière mise à jour : 2025",
    sections: [
      {
        title: "1. PRÉSENTATION",
        items: [
          "Vetrina.tn est une plateforme de mise en relation entre vendeurs et acheteurs pour la vente en ligne de vêtements, accessoires et articles de décoration.",
          "Vetrina.tn agit exclusivement en qualité d’intermédiaire technique et n’est pas partie aux contrats de vente conclus entre vendeurs et acheteurs.",
        ],
      },
      {
        title: "2. ACCÈS ET INSCRIPTION",
        items: [
          "L’accès à certains services nécessite la création d’un compte.",
          "Les utilisateurs s’engagent à fournir des informations exactes et à jour.",
        ],
      },
      {
        title: "3. COMPTES UTILISATEURS",
        items: [
          "Chaque utilisateur est responsable de la confidentialité de ses identifiants.",
          "Toute utilisation du compte est réputée effectuée par son titulaire.",
        ],
      },
      {
        title: "4. RÔLE DE VETRINA.TN",
        items: [
          "Vetrina.tn héberge les annonces.",
          "Vetrina.tn facilite la mise en relation.",
          "Vetrina.tn n’intervient pas dans les paiements, livraisons ou retours.",
        ],
      },
      {
        title: "5. RESPONSABILITÉ DES VENDEURS",
        items: [
          "Les vendeurs sont seuls responsables des produits proposés.",
          "Les vendeurs sont seuls responsables des informations publiées.",
          "Les vendeurs sont seuls responsables de la conformité légale.",
          "Les vendeurs sont seuls responsables des livraisons et remboursements.",
        ],
      },
      {
        title: "6. CONTENUS INTERDITS",
        items: [
          "Produits ou contenus illicites, contrefaits, trompeurs ou portant atteinte aux droits de tiers sont interdits.",
        ],
      },
      {
        title: "7. SUSPENSION",
        items: [
          "Vetrina.tn peut suspendre ou supprimer un compte sans préavis en cas de non-respect des CGU.",
        ],
      },
      {
        title: "8. DONNÉES PERSONNELLES",
        items: ["Le traitement des données est régi par la Politique de Confidentialité."],
      },
      {
        title: "9. RESPONSABILITÉ",
        items: ["Vetrina.tn n’est pas responsable des litiges entre vendeurs et acheteurs."],
      },
      {
        title: "10. DROIT APPLICABLE",
        items: ["Droit tunisien – juridictions tunisiennes compétentes."],
      },
    ],
  },
  vendeurs: {
    title: "CONDITIONS GÉNÉRALES DE VENTE – VENDEURS",
    intro: "Dernière mise à jour : 2025",
    sections: [
      {
        title: "1. INSCRIPTION",
        items: ["Le vendeur garantit être légalement autorisé à vendre."],
      },
      {
        title: "2. OBLIGATIONS",
        items: [
          "Le vendeur s’engage à fournir des informations exactes.",
          "Le vendeur s’engage à livrer les produits.",
          "Le vendeur s’engage à gérer retours et remboursements.",
          "Le vendeur s’engage à respecter la loi tunisienne.",
        ],
      },
      {
        title: "3. PRODUITS INTERDITS",
        items: ["Produits contrefaits, illicites ou dangereux sont interdits."],
      },
      {
        title: "4. RESPONSABILITÉ",
        items: ["Le vendeur est seul responsable des produits et des litiges."],
      },
      {
        title: "5. SUSPENSION",
        items: ["Vetrina.tn peut suspendre ou supprimer un compte vendeur."],
      },
    ],
  },
  acheteurs: {
    title: "CONDITIONS GÉNÉRALES DE VENTE – ACHETEURS",
    intro: "Dernière mise à jour : 2025",
    sections: [
      {
        title: "1. OBJET",
        items: ["Les présentes CGV encadrent les achats réalisés sur Vetrina.tn."],
      },
      {
        title: "2. CONTRAT DE VENTE",
        items: ["Le contrat est conclu directement entre l’acheteur et le vendeur."],
      },
      {
        title: "3. PRODUITS",
        items: [
          "Les produits sont décrits par les vendeurs sous leur seule responsabilité.",
        ],
      },
      {
        title: "4. PRIX",
        items: ["Les prix sont indiqués en dinars tunisiens (TND)."],
      },
      {
        title: "5. COMMANDE",
        items: [
          "Toute commande constitue une offre d’achat.",
          "La vente est définitive après acceptation du vendeur.",
        ],
      },
      {
        title: "6. LIVRAISON",
        items: [
          "La livraison est assurée par le vendeur.",
          "Vetrina.tn n’est pas responsable des retards.",
        ],
      },
      {
        title: "7. RETOURS",
        items: ["Les conditions de retour sont définies par chaque vendeur."],
      },
      {
        title: "8. RESPONSABILITÉ",
        items: ["Vetrina.tn décline toute responsabilité liée aux produits."],
      },
      {
        title: "9. DROIT APPLICABLE",
        items: ["Droit tunisien."],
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
            Retrouvez ici les conditions qui encadrent l&apos;utilisation de Vetrina.tn
            pour la communauté, les vendeurs et les acheteurs.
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
