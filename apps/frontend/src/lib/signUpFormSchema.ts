import { signUpRequestSchema } from "@bw-todo/domain"
import { z } from "zod"

export const signUpFormSchema = signUpRequestSchema
  .extend({ passwordConfirmation: z.string() })
  .refine((values) => values.password === values.passwordConfirmation, {
    error: "Passwords don't match",
    path: ["passwordConfirmation"],
  })

export type SignUpFormValues = z.output<typeof signUpFormSchema>
