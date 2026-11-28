import { z } from "zod"

const testEnvironmentSchema = z.object({
  TEST_DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
})

export function getTestDatabaseUrl() {
  const result = testEnvironmentSchema.safeParse(process.env)

  if (!result.success) {
    throw new Error(`Invalid test environment:\n${z.prettifyError(result.error)}`)
  }
  
  return result.data.TEST_DATABASE_URL
}
