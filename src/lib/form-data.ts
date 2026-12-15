type FormValue = string | number | Blob | null | undefined;

/** Construit un `FormData` en ignorant les valeurs absentes (plus de « null » envoyé en texte). */
export function toFormData(fields: Record<string, FormValue>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === null || value === undefined) continue;
    formData.append(key, typeof value === "number" ? String(value) : value);
  }
  return formData;
}
