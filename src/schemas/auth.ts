import { z } from "zod";

/** Réponse du backend `connexion/token` : jeton + nom d'utilisateur renvoyé par le serveur. */
export const backendTokenSchema = z
  .object({
    access_token: z.string().min(1),
    refresh_token: z.string().min(1),
    user: z.string(),
  })
  .transform(({ access_token, refresh_token, user }) => ({ 
    accessToken: access_token, 
    refreshToken: refresh_token,
    username: user }));

/** État de session exposé au navigateur (jamais le jeton). */
export const sessionSchema = z.object({
  isAuthenticated: z.boolean(),
  username: z.string().nullable(),
});