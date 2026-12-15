import { z } from "zod";
import { idSchema, nullableString } from "./common";

export const partenaireSchema = z
  .object({
    id: idSchema,
    name: nullableString,
    file_name: nullableString,
  })
  .transform(({ file_name, name, ...rest }) => ({
    ...rest,
    name: name ?? "",
    logo: file_name,
  }));

export const partenaireListSchema = z.array(partenaireSchema);
