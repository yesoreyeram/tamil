import { z } from "zod";
export const source = "https://www.projectmadurai.org/pmworks.html";
export const formats = {
  read: /^pmuni[\w-]+\.html$/i,
  pdf: /^pm[\w-]+\.pdf$/i,
};
export const entry = z.strictObject({
  id: z.string().regex(/^pm-[a-f0-9]{12}$/),
  no: z.string().min(1),
  title: z.string().min(1),
  author: z.string(),
  genre: z.string(),
  read: z.array(z.string().regex(formats.read)),
  pdf: z.array(z.string().regex(formats.pdf)),
});
export type Entry = z.infer<typeof entry>;
export const catalogue = z
  .array(entry)
  .min(1)
  .refine(
    (rows) => new Set(rows.map((r) => r.id)).size === rows.length,
    "Repeated identity",
  );
