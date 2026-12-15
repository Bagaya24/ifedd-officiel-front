"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionApi } from "@/api/session";
import { queryKeys } from "@/lib/query-keys";
import type { LoginInput, Session } from "@/types";

const SIGNED_OUT: Session = { isAuthenticated: false, username: null };

/** État de connexion de l'administrateur (lu depuis le cookie httpOnly via `/api/auth/session`). */
export function useSession() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: ({ signal }) => sessionApi.get(signal),
    staleTime: 5 * 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => sessionApi.login(input),
    onSuccess: (session) => queryClient.setQueryData(queryKeys.session, session),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => sessionApi.logout(),
    onSuccess: () => {
      // On vide tout le cache : plus aucune donnée d'administration ne doit rester en mémoire.
      queryClient.clear();
      queryClient.setQueryData(queryKeys.session, SIGNED_OUT);
    },
  });
}
