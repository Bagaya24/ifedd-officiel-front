import { environmentManager, MutationCache, QueryClient } from "@tanstack/react-query";
import { isApiError } from "./api/errors";
import { queryKeys } from "./query-keys";

function makeQueryClient(): QueryClient {
  const client: QueryClient = new QueryClient({
    mutationCache: new MutationCache({
      onError: (error) => {
        // Session refusée par le backend : on resynchronise l'état de connexion de l'interface.
        if (isApiError(error) && error.code === "UNAUTHORIZED") {
          void client.invalidateQueries({ queryKey: queryKeys.session });
        }
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        // Inutile de rejouer une erreur 4xx (requête invalide, non autorisée…).
        retry: (failureCount: number, error: unknown) => {
          if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
          return failureCount < 2;
        },
      },
      mutations: { retry: false },
    },
  });
  return client;
}

let browserQueryClient: QueryClient | undefined;

/** Serveur : un client par requête. Navigateur : un singleton (évite de le recréer si React suspend). */
export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
