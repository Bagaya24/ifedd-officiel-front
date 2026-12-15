import { z } from "zod";
import { idSchema, nullableString } from "./common";

export const photoSchema = z
  .object({
    id: idSchema,
    file_name: z.string(),
    legend: nullableString,
  })
  .transform(({ file_name, legend, ...rest }) => ({
    ...rest,
    fileName: file_name,
    legend: legend ?? "",
  }));

export const photoListSchema = z.array(photoSchema);
