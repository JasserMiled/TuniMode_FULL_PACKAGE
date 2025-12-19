"use client";

import AppHeader from "@/src/components/AppHeader";

export default function ContactPage() {
  return (
    <main className="bg-white min-h-screen">
      <AppHeader />

      <section className="max-w-4xl mx-auto px-6 py-12 space-y-6">
        <p className="text-sm font-semibold text-[#00A0B0] uppercase tracking-wide">
          Contact
        </p>
        <h1 className="text-3xl font-bold text-neutral-900">Restons en contact</h1>
        <p className="text-base text-neutral-700 max-w-3xl">
          Une question sur une commande, un retour sur la plateforme ou une idée
          de collaboration ? Nous sommes là pour vous aider.
        </p>

        <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-6">
          <h2 className="text-xl font-semibold text-neutral-900">Support &amp; assistance</h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Utilisez la messagerie intégrée pour discuter avec les vendeurs ou acheteurs.
            Pour toute demande liée à votre compte, vos commandes ou un problème technique,
            contactez-nous à l’adresse suivante :
          </p>
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#005B63] border border-[#00A0B0]">
            support@tunimode.com
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-neutral-900">Collaborations</h2>
          <p className="text-sm text-neutral-700 leading-relaxed">
            Vous souhaitez organiser un événement, proposer un partenariat ou parler de
            mode circulaire en Tunisie ? Écrivez-nous pour échanger sur vos idées.
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-6 space-y-3">
          <h3 className="text-lg font-semibold text-neutral-900">Horaires</h3>
          <p className="text-sm text-neutral-700">
            Du lundi au vendredi de 9h à 18h (UTC+1). Nous répondons généralement sous
            24h ouvrées.
          </p>
        </div>
      </section>
    </main>
  );
}
