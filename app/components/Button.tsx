// bouton réutilisable : <Button type="submit">Texte</Button>
// accepte tous les attributs d'un <button> normal (type, onClick, disabled, ...)
import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export default function Button(props: ButtonProps) {
  const { children, ...buttonProps } = props; // children = le texte entre les balises
  return (
    <button
      className="rounded border bg-blue-900 px-4 py-2 text-white hover:bg-gray-800"
      {...buttonProps}
    >
      {children}
    </button>
  );
}
