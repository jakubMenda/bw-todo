import { randomBytes } from "node:crypto"
import { copyFile, readFile, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"

const jwtSecretPlaceholderPattern = /^JWT_SECRET=.*$/m

const environmentFiles = [
  { example: ".env.example", target: ".env" },
  { example: "apps/api/.env.example", target: "apps/api/.env", generatesJwtSecret: true },
  { example: "apps/frontend/.env.example", target: "apps/frontend/.env" },
]

function generateJwtSecret() {
  return randomBytes(48).toString("base64url")
}

async function writeWithGeneratedJwtSecret(example, target) {
  const content = await readFile(example, "utf8")
  await writeFile(target, content.replace(jwtSecretPlaceholderPattern, `JWT_SECRET=${generateJwtSecret()}`))
}

async function prepareEnvironmentFile({ example, target, generatesJwtSecret = false }) {
  const targetExists = existsSync(target)

  if (targetExists) {
    console.log(`kept     ${target} (already exists)`)
    return
  }

  if (generatesJwtSecret) {
    await writeWithGeneratedJwtSecret(example, target)
  } else {
    await copyFile(example, target)
  }

  console.log(`created  ${target} from ${example}`)
}

for (const environmentFile of environmentFiles) {
  await prepareEnvironmentFile(environmentFile)
}
