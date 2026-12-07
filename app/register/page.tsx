// page d'inscription "/register" -> appelle register() de app/lib/auth.ts
// les erreurs reviennent dans l'URL : /register?error=taken
import Link from "next/link";
import Field from "@/app/components/Field";
import Button from "@/app/components/Button";
import { register } from "@/app/lib/auth";

export const instant = false; // obligatoire car on lit searchParams (sinon npm run build plante)

export default async function RegisterPage(props: PageProps<"/register">) {
  const { error } = await props.searchParams;

  const messages: Record<string, string> = {
    invalid: "Saisis un email et un mot de passe d’au moins 8 caractères.",
    long: "Le mot de passe est trop long (limite de 72 octets de bcrypt).",
    taken: "Cet email est déjà utilisé.",
  };

  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="mb-6 text-3xl font-bold">Inscription</h1>

      {typeof error === "string" && messages[error] && (
        <p role="alert" className="mb-4 text-red-600">
          {messages[error]}
        </p>
      )}

      <form action={register} className="flex flex-col gap-4">
        <Field
          label="Email"
          type="email"
          name="login"
          autoComplete="username"
          required
        />
        <Field
          label="Mot de passe"
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Button type="submit">Créer mon compte</Button>
      </form>

      {/* Link et pas <a> sinon npm run lint donne une erreur */}
      <Link href="/login" className="mt-4 inline-block underline">
        Déjà inscrit ? Se connecter
      </Link>
    </main>
  );
}
