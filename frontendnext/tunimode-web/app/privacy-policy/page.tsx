import AppHeader from "@/src/components/AppHeader";

const collectedData = [
  "nom, prénom",
  "email, téléphone",
  "adresse de livraison",
  "données de navigation",
];

const purposes = ["gestion des comptes", "commandes", "communication", "sécurité"];

const rights = ["accès", "rectification", "suppression", "opposition"];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <AppHeader />

      <section className="mx-auto max-w-4xl px-6 py-12 space-y-8">
        <header className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#00A0B0]">
            POLITIQUE DE CONFIDENTIALITÉ – VETRINA.TN
          </p>
          <h1 className="text-3xl font-bold text-neutral-900">
            Politique de confidentialité
          </h1>
          <p className="text-base text-neutral-700">Dernière mise à jour : 2025</p>
        </header>

        <div className="space-y-6 text-sm text-neutral-700 leading-relaxed">
          <p>
            Les données personnelles sont traitées conformément à la loi tunisienne
            n°2004-63 et aux principes du RGPD.
          </p>

          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 space-y-3">
            <h2 className="text-lg font-semibold text-neutral-900">Données collectées</h2>
            <ul className="list-disc pl-5 space-y-2">
              {collectedData.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-lg font-semibold text-neutral-900">Finalités</h2>
            <ul className="list-disc pl-5 space-y-2">
              {purposes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <p>Les données ne sont jamais vendues.</p>

          <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 space-y-3">
            <h2 className="text-lg font-semibold text-neutral-900">Droits</h2>
            <ul className="list-disc pl-5 space-y-2">
              {rights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-dashed border-[#00A0B0] bg-[#E0F7FA] p-6 space-y-2">
            <h2 className="text-lg font-semibold text-neutral-900">Contact</h2>
            <p>contact@vetrina.tn</p>
          </div>
        </div>
      </section>
    </main>
  );
}
