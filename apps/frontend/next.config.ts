import type { NextConfig } from "next"
import { z } from "zod"

const environmentSchema = z.object({
  API_URL: z.url({ protocol: /^https?$/ }),
})

function parseEnvironment() {
  const result = environmentSchema.safeParse(process.env)

  if (!result.success) {
    throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`)
  }

  return result.data
}

const environment = parseEnvironment()

const nextConfig: NextConfig = {
  transpilePackages: ["@bw-todo/domain"],
  rewrites() {
    return [{ source: "/api/:path*", destination: `${environment.API_URL}/api/:path*` }]
  },
}

export default nextConfig
