import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryColumn()
  id: string;

  @Index()
  @Column()
  familyId: string;

  @Index()
  @Column()
  userId: string;

  @Column({ type: 'timestamp' })
  createdAt: Date;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'timestamp' })
  familyExpiresAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  usedAt: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  claims: Record<string, unknown> | null;
}

@Entity('revoked_families')
export class RevokedFamily {
  @PrimaryColumn()
  familyId: string;

  @Index()
  @Column()
  userId: string;

  @Column({ type: 'timestamp' })
  revokedAt: Date;
}
