import { z } from "zod";
import { idSchema, nullableString } from "./common";

export const rapportSchema = z
  .object({
    id: idSchema,
    title: z.string(),
    cover_image: nullableString,
    file_name: nullableString,
  })
  .transform(({ cover_image, file_name, ...rest }) => ({
    ...rest,
    coverImage: cover_image,
    fileName: file_name,
  }));

export const rapportListSchema = z.array(rapportSchema);
