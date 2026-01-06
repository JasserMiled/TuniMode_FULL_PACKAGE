import Link from "next/link";

export default function HomeFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neutral-900">Vetrina</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>À propos de Vetrina</li>
            </ul>
            
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neutral-900">Découvrir</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>Acheter sur Vetrina</li>
              <li>Vendre sur Vetrina</li>
              <li>Politique de retour</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-neutral-900">Aide & Information</h3>
            <ul className="space-y-2 text-sm text-neutral-600">
              <li>Contactez Nous</li>
              <li>
                <Link className="hover:text-neutral-900" href="/terms">
                  Conditions générales d&apos;utilisation
                </Link>
              </li>
              <li>
                <Link className="hover:text-neutral-900" href="/privacy-policy">
                  Politique de confidentialité
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-200">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-6 text-sm text-neutral-600 sm:flex-row sm:flex-wrap sm:gap-6">
          <span>Centre de protection de la vie privée</span>
          <span>Politique de cookies</span>
          <span>Paramètres des cookies</span>
          <span>Termes et Conditions</span>
          <span>Notre plateforme</span>
        </div>
      </div>
    </footer>
  );
}
