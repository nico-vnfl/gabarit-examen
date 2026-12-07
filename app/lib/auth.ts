// authentification : inscription, connexion, utilisateur connecté, déconnexion
// pas besoin de modifier à l'exam (sauf si on demande d'autres champs pour l'inscription)

"use server";

import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { compare, hash } from "bcryptjs"; // hash = chiffrer le mdp / compare = vérifier
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

// INSCRIPTION -> app/register/page.tsx
export async function register(form: FormData) {
  const loginValue = form.get("login");
  const passwordValue = form.get("password");

  if (typeof loginValue !== "string" || typeof passwordValue !== "string") {
    redirect("/register?error=invalid");
  }

  const login = loginValue.trim();
  const password = passwordValue;

  // email valide + mdp d'au moins 8 caractères
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login) || password.length < 8) {
    redirect("/register?error=invalid");
  }

  // bcrypt ne prend que 72 octets max
  if (new TextEncoder().encode(password).length > 72) {
    redirect("/register?error=long");
  }

  const passwordHash = await hash(password, 10); // on stocke le hash, jamais le mdp

  const createdUsers = await db
    .insert(usersTable)
    .values({ login, password: passwordHash })
    .onConflictDoNothing({ target: usersTable.login }) // email déjà pris => n'insère rien
    .returning({ id: usersTable.id });

  if (createdUsers.length === 0) {
    redirect("/register?error=taken");
  }

  redirect("/login");
}

// CONNEXION -> app/login/page.tsx
export async function login(form: FormData) {
  const login = String(form.get("login"));
  const password = String(form.get("password"));
  const users = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.login, login));
  const loggedIn =
    users.length > 0 ? await compare(password, users[0].password) : false;
  if (loggedIn) {
    // cookie "session" = login;signature  (signature = hash(SECRET + login))
    // => impossible de fabriquer un faux cookie sans connaître SECRET (.env)
    const secret = process.env.SECRET;
    const signature = await hash(secret + login, 10);
    const cookieStore = await cookies();
    cookieStore.set("session", `${login};${signature}`);
  }
  redirect((await headers()).get("referer") ?? "/"); // retour à la page d'avant
}

// QUI EST CONNECTÉ ? renvoie le login (email) ou null
// utilisation dans une page : const user = await getCurrentUser();
// (la page doit avoir export const instant = false; car ça lit les cookies)
export async function getCurrentUser() {
  const session = (await cookies()).get("session")?.value;
  if (!session) return null;
  const i = session.lastIndexOf(";");
  const login = session.slice(0, i);
  const signature = session.slice(i + 1);
  const valid = await compare(process.env.SECRET + login, signature);
  return valid ? login : null;
}

// DÉCONNEXION : <form action={logout}><Button type="submit">Déconnexion</Button></form>
export async function logout() {
  (await cookies()).delete("session");
  redirect("/");
}
