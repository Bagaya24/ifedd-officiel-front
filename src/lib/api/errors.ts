/** Gestion centralisée des erreurs d'API. Sûr côté serveur et côté navigateur. */

export type ApiErrorCode =
  | "NETWORK"
  | "TIMEOUT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "SERVER"
  | "INVALID_RESPONSE"
  | "UNKNOWN";

const DEFAULT_MESSAGES: Readonly<Record<ApiErrorCode, string>> = {
  NETWORK: "Impossible de joindre le serveur. Vérifiez votre connexion.",
  TIMEOUT: "Le serveur met trop de temps à répondre. Veuillez réessayer.",
  UNAUTHORIZED: "Votre session a expiré. Veuillez vous reconnecter.",
  FORBIDDEN: "Vous n'avez pas les droits nécessaires pour cette action.",
  NOT_FOUND: "La ressource demandée est introuvable.",
  VALIDATION: "Les informations envoyées sont invalides.",
  SERVER: "Le serveur a rencontré un problème. Veuillez réessayer plus tard.",
  INVALID_RESPONSE: "Le serveur a renvoyé une réponse inattendue.",
  UNKNOWN: "Une erreur est survenue. Veuillez réessayer.",
};

export interface ApiErrorInit {
  /** Statut HTTP (0 pour une erreur réseau). */
  status: number;
  code?: ApiErrorCode;
  /** Message destiné à l'utilisateur. Par défaut : message générique du code. */
  message?: string;
  details?: unknown;
  cause?: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details: unknown;

  constructor({ status, code, message, details, cause }: ApiErrorInit) {
    const resolvedCode = code ?? codeFromStatus(status);
    super(message ?? DEFAULT_MESSAGES[resolvedCode], { cause });
    this.name = "ApiError";
    this.status = status;
    this.code = resolvedCode;
    this.details = details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function codeFromStatus(status: number): ApiErrorCode {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 400 || status === 409 || status === 422) return "VALIDATION";
  if (status >= 500) return "SERVER";
  return "UNKNOWN";
}

/** Extrait le message d'erreur d'un corps de réponse (FastAPI : `detail`, ou `message`). */
export function extractDetail(body: unknown): string | null {
  if (typeof body === "string") return body.trim() || null;
  if (typeof body !== "object" || body === null) return null;

  if ("detail" in body) {
    const { detail } = body;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const messages = detail
        .map((entry: unknown) =>
          typeof entry === "object" && entry !== null && "msg" in entry && typeof entry.msg === "string"
            ? entry.msg
            : null,
        )
        .filter((msg): msg is string => msg !== null);
      if (messages.length > 0) return messages.join(" ");
    }
  }
  if ("message" in body && typeof body.message === "string") return body.message;
  return null;
}

export function apiErrorFromResponse(status: number, body: unknown): ApiError {
  const code = codeFromStatus(status);
  // On n'affiche le détail du backend que pour les erreurs de saisie : jamais pour les 5xx.
  const detail = code === "VALIDATION" ? extractDetail(body) : null;
  return new ApiError({ status, code, message: detail ?? undefined, details: body });
}

/** Message affichable à l'utilisateur pour n'importe quelle erreur. */
export function getErrorMessage(error: unknown, fallback: string = DEFAULT_MESSAGES.UNKNOWN): string {
  if (isApiError(error)) return error.message;
  return fallback;
}
