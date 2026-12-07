// page de connexion "/login" -> appelle login() de app/lib/auth.ts
import Field from "@/app/components/Field";
import Button from "@/app/components/Button";
import { login } from "@/app/lib/auth";

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="mb-6 text-3xl font-bold">Connexion</h1>

      {/* action={login} : à l'envoi, la fonction serveur reçoit le FormData */}
      <form action={login} className="flex flex-col gap-4">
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
          autoComplete="current-password"
          required
        />
        <Button type="submit">Se connecter</Button>
      </form>
    </main>
  );
}
