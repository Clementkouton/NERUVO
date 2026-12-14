// ============================================================
// NERUVO — Navbar (wrapper serveur). Récupère la session côté
// serveur puis délègue le rendu interactif (méga-menus Codédex,
// palette ⌘K, accordéon mobile) à NavbarClient.
// ============================================================
import { getSession } from "@/lib/session";
import { NavbarClient } from "./navbar-client";

export async function Navbar() {
  const session = await getSession();
  return <NavbarClient authed={Boolean(session)} />;
}
