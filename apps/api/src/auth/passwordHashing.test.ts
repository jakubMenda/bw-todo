import { describe, expect, it } from "vitest"
import {
  hashPassword,
  parsePasswordHash,
  recommendedPasswordHashingParameters,
  verifyPassword,
} from "./passwordHashing"

describe("hashPassword", () => {
  it("produces an argon2id hash that does not contain the password", async () => {
    const encodedHash = await hashPassword("Str0ng!password")

    expect(encodedHash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/)
    expect(encodedHash).not.toContain("Str0ng!password")
  })

  it("uses a random salt so the same password hashes differently", async () => {
    const firstHash = await hashPassword("Str0ng!password")
    const secondHash = await hashPassword("Str0ng!password")

    expect(firstHash).not.toBe(secondHash)
  })

  it("stores the parameters it was created with", async () => {
    const encodedHash = await hashPassword("Str0ng!password")

    expect(parsePasswordHash(encodedHash)).toMatchObject(recommendedPasswordHashingParameters)
  })
})

describe("verifyPassword", () => {
  it("accepts the correct password", async () => {
    const encodedHash = await hashPassword("Str0ng!password")

    await expect(verifyPassword("Str0ng!password", encodedHash)).resolves.toBe(true)
  })

  it("rejects a wrong password", async () => {
    const encodedHash = await hashPassword("Str0ng!password")

    await expect(verifyPassword("Str0ng!passworD", encodedHash)).resolves.toBe(false)
  })

  it("verifies hashes created with other parameters", async () => {
    const encodedHash = await hashPassword("Str0ng!password", {
      memory: 8192,
      passes: 1,
      parallelism: 1,
      tagLength: 16,
    })

    await expect(verifyPassword("Str0ng!password", encodedHash)).resolves.toBe(true)
  })

  it("rejects a malformed hash instead of throwing", async () => {
    await expect(verifyPassword("Str0ng!password", "not-a-hash")).resolves.toBe(false)
  })
})
