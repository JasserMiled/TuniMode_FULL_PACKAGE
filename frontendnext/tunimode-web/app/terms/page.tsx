"use client";

import AppHeader from "@/src/components/AppHeader";

export default function TermsPage() {
  return (
    <main className="bg-white min-h-screen">
      <AppHeader />

      <section className="max-w-5xl mx-auto px-6 py-12 space-y-6">
        <p className="text-sm font-semibold text-[#00A0B0] uppercase tracking-wide">
          Conditions d&apos;utilisation
        </p>
        <h1 className="text-3xl font-bold text-neutral-900">
          Règles d’utilisation de TuniMode
        </h1>
        <p className="text-base text-neutral-700 max-w-3xl">
          En utilisant TuniMode, vous acceptez les principes ci-dessous. Ils sont
          conçus pour protéger la communauté et garantir des échanges simples et
          sécurisés.
        </p>

        <div className="space-y-6">
          <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">Comptes &amp; sécurité</h2>
            <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-2">
              <li>Utilisez des informations exactes pour créer votre compte.</li>
              <li>Protégez vos identifiants et évitez de partager vos accès.</li>
              <li>Signalez toute activité suspecte pour aider à sécuriser la plateforme.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3 shadow-sm">
            <h2 className="text-xl font-semibold text-neutral-900">Annonces et contenu</h2>
            <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-2">
              <li>Publiez uniquement des articles que vous possédez et décrivez-les honnêtement.</li>
              <li>Ajoutez des photos claires et évitez tout contenu trompeur ou offensant.</li>
              <li>Nous pouvons retirer une annonce qui ne respecte pas ces règles.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 space-y-3">
            <h2 className="text-xl font-semibold text-neutral-900">Transactions</h2>
            <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-2">
              <li>Confirmez les détails (taille, état, prix, livraison) avant de conclure.</li>
              <li>Respectez vos engagements de paiement et d’envoi dans les délais annoncés.</li>
              <li>En cas de litige, utilisez la messagerie pour échanger puis contactez le support.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-neutral-200 bg-white p-6 space-y-3 shadow-sm">
            <h2 className="text-xl font-semibold text-neutral-900">Respect de la communauté</h2>
            <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-2">
              <li>Communiquez avec courtoisie et respect entre acheteurs et vendeurs.</li>
              <li>Ne partagez pas de données personnelles sensibles dans les échanges.</li>
              <li>Le non-respect des règles peut entraîner la suspension du compte.</li>
            </ul>
          </section>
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
