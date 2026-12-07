// barre de navigation (affichée sur toutes les pages via layout.tsx)
// EXAM: après avoir renommé app/blog -> vérifier TOUS les href + les textes
// pour ajouter une page : copier un <li> et changer href + texte
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="bg-gray-800 p-4 text-white">
      {/* mobile : en colonne / à partir de md : en ligne */}
      <ul className="flex flex-col gap-4 md:flex-row md:flex-wrap">
        <li>
          <Link href="/" className="hover:text-gray-400">
            Accueil
          </Link>
        </li>
        <li>
          <Link href="/blog" className="hover:text-gray-400">
            Articles
          </Link>
        </li>
        <li>
          <Link href="/blog/new" className="hover:text-gray-400">
            Nouvel article
          </Link>
        </li>
        <li>
          <Link href="/login" className="hover:text-gray-400">
            Connexion
          </Link>
        </li>
        <li>
          <Link href="/register" className="hover:text-gray-400">
            Inscription
          </Link>
        </li>
      </ul>
    </nav>
  );
}
