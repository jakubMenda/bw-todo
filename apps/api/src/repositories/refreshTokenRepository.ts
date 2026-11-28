import type { RefreshToken } from "@bw-todo/domain"
import { and, eq, isNull } from "drizzle-orm"
import type { Database } from "../database/database"
import { refreshTokenTable } from "../database/schema"

type RefreshTokenRow = typeof refreshTokenTable.$inferSelect

export type CreateRefreshTokenInput = {
  userId: string
  tokenHash: string
  expiresAt: Date
}

function toRefreshToken(row: RefreshTokenRow): RefreshToken {
  return {
    id: row.id,
    userId: row.userId,
    tokenHash: row.tokenHash,
    expiresAt: row.expiresAt,
    revokedAt: row.revokedAt,
    createdAt: row.createdAt,
  }
}

export function createRefreshTokenRepository(database: Database) {
  return {
    async create(input: CreateRefreshTokenInput): Promise<RefreshToken> {
      const [row] = await database.insert(refreshTokenTable).values(input).returning()

      if (!row) {
        throw new Error("Inserting a refresh token returned no row")
      }

      return toRefreshToken(row)
    },

    async findByTokenHash(tokenHash: string): Promise<RefreshToken | undefined> {
      const [row] = await database.select().from(refreshTokenTable).where(eq(refreshTokenTable.tokenHash, tokenHash))
      
      return row && toRefreshToken(row)
    },

    async revokeIfActive(id: string, revokedAt: Date): Promise<boolean> {
      const revokedRows = await database
        .update(refreshTokenTable)
        .set({ revokedAt })
        .where(and(eq(refreshTokenTable.id, id), isNull(refreshTokenTable.revokedAt)))
        .returning({ id: refreshTokenTable.id })
        
      return revokedRows.length > 0
    },

    async revokeAllActiveForUser(userId: string, revokedAt: Date): Promise<void> {
      await database
        .update(refreshTokenTable)
        .set({ revokedAt })
        .where(and(eq(refreshTokenTable.userId, userId), isNull(refreshTokenTable.revokedAt)))
    },
  }
}

export type RefreshTokenRepository = ReturnType<typeof createRefreshTokenRepository>
