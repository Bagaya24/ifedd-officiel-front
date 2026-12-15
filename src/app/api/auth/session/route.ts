import { noStoreJson } from "@/lib/api/route-helpers";
import { getSession } from "@/lib/auth/session";

/** État de session pour l'interface (jamais le jeton). */
export async function GET() {
  return noStoreJson(await getSession());
}
