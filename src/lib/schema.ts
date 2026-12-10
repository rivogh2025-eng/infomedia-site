import { z } from "zod";
import { needs, pcs } from "./site";
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom.").max(100),
  company: z.string().trim().min(2, "Indiquez votre entreprise.").max(120),
  phone: z.string().trim().regex(/^[+()\d\s.-]{8,20}$/, "Numéro invalide (ex. 034 00 000 00)."),
  email: z.string().trim().email("Adresse e-mail invalide.").max(120).or(z.literal("")),
  need: z.enum(needs, { errorMap: () => ({ message: "Choisissez un type de besoin." }) }),
  pcs: z.enum(pcs, { errorMap: () => ({ message: "Choisissez une tranche." }) }),
  message: z.string().trim().min(10, "Décrivez votre besoin (10 caractères minimum).").max(2000),
  consent: z.literal(true, { errorMap: () => ({ message: "Votre accord est nécessaire pour traiter la demande." }) }),
});
export type ContactInput = z.infer<typeof contactSchema>;
