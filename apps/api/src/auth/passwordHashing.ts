import { argon2, randomBytes, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const deriveArgon2Key = promisify(argon2)

const algorithm = "argon2id"
const argon2Version = 19
const saltLength = 16

export type PasswordHashingParameters = {
  memory: number
  passes: number
  parallelism: number
  tagLength: number
}

export const recommendedPasswordHashingParameters: PasswordHashingParameters = {
  memory: 19456,
  passes: 2,
  parallelism: 1,
  tagLength: 32,
}

type ParsedPasswordHash = PasswordHashingParameters & { salt: Buffer; hash: Buffer }

function encodePasswordHash(parameters: PasswordHashingParameters, salt: Buffer, hash: Buffer) {
  const encodedParameters = `m=${String(parameters.memory)},t=${String(parameters.passes)},p=${String(parameters.parallelism)}`
  return `$${algorithm}$v=${String(argon2Version)}$${encodedParameters}$${salt.toString("base64url")}$${hash.toString("base64url")}`
}

const encodedPasswordHashPattern = /^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$([\w-]+)\$([\w-]+)$/

export function parsePasswordHash(encodedHash: string): ParsedPasswordHash | undefined {
  const match = encodedPasswordHashPattern.exec(encodedHash)

  if (!match) {
    return undefined
  }

  const [, memory, passes, parallelism, encodedSalt, encodedHashValue] = match
  const hash = Buffer.from(encodedHashValue ?? "", "base64url")
  
  return {
    memory: Number(memory),
    passes: Number(passes),
    parallelism: Number(parallelism),
    tagLength: hash.length,
    salt: Buffer.from(encodedSalt ?? "", "base64url"),
    hash,
  }
}

function deriveHash(password: string, salt: Buffer, parameters: PasswordHashingParameters) {
  return deriveArgon2Key(algorithm, { message: password, nonce: salt, ...parameters })
}

export async function hashPassword(
  password: string,
  parameters: PasswordHashingParameters = recommendedPasswordHashingParameters,
) {
  const salt = randomBytes(saltLength)
  const hash = await deriveHash(password, salt, parameters)

  return encodePasswordHash(parameters, salt, hash)
}

export async function verifyPassword(password: string, encodedHash: string) {
  const parsedHash = parsePasswordHash(encodedHash)

  if (!parsedHash) {
    return false
  }

  const { salt, hash, ...parameters } = parsedHash
  const candidateHash = await deriveHash(password, salt, parameters)
  
  return candidateHash.length === hash.length && timingSafeEqual(candidateHash, hash)
}
