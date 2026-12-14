import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { AuthenticationStorage, type RefreshTokenStore, type RefreshTokenRecord } from '@nestjs/authentication';
import { RefreshToken, RevokedFamily } from './refresh-token.entity.js';

@Injectable()
export class RefreshTokenStoreService implements RefreshTokenStore {
  constructor(
    @InjectRepository(RefreshToken, 'auth')
    private readonly tokenRepo: Repository<RefreshToken>,
    @InjectRepository(RevokedFamily, 'auth')
    private readonly revokedRepo: Repository<RevokedFamily>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const row = await this.tokenRepo.findOneBy({ id });
    if (!row) return undefined;
    return {
      id: row.id,
      familyId: row.familyId,
      userId: row.userId,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      familyExpiresAt: row.familyExpiresAt,
      ...(row.usedAt ? { usedAt: row.usedAt } : {}),
      ...(row.claims ? { claims: row.claims } : {}),
    };
  }

  async saveRefreshToken(record: RefreshTokenRecord): Promise<void> {
    await this.tokenRepo.save({
      id: record.id,
      familyId: record.familyId,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      familyExpiresAt: record.familyExpiresAt,
      usedAt: record.usedAt ?? null,
      claims: record.claims ?? null,
    });
    // Sweep expired families
    await this.tokenRepo.delete({ familyExpiresAt: LessThan(new Date()) });
    await this.revokedRepo
      .createQueryBuilder()
      .delete()
      .where(
        'familyId NOT IN (SELECT DISTINCT "familyId" FROM refresh_tokens)',
      )
      .execute();
  }

  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const result = await this.tokenRepo
      .createQueryBuilder()
      .update()
      .set({ usedAt: at })
      .where('id = :id AND "usedAt" IS NULL', { id })
      .execute();
    return (result.affected ?? 0) > 0;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    const existing = await this.revokedRepo.findOneBy({ familyId });
    if (existing) return;
    const token = await this.tokenRepo.findOneBy({ familyId });
    await this.revokedRepo.save({
      familyId,
      userId: token?.userId ?? '',
      revokedAt: new Date(),
    });
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return await this.revokedRepo.existsBy({ familyId });
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    const tokens = await this.tokenRepo.find({
      where: { userId },
      select: { familyId: true },
    });
    const familyIds = [...new Set(tokens.map((t) => t.familyId))];
    for (const familyId of familyIds) {
      await this.revokeRefreshTokenFamily(familyId);
    }
  }
}
