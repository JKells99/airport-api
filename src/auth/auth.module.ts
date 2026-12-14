import './authentication.types.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { UsersModule } from '../users/users.module.js';
import { CredentialsService } from './credentials.service.js';
import { JwtAuth } from './jwt-auth.provider.js';
import { AuthController, MeController } from './auth.controller.js';
import { AdminPolicy } from './admin.policy.js';
import { RefreshToken, RevokedFamily } from './refresh-token.entity.js';
import { RefreshTokenStoreService } from './refresh-token-store.service.js';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      name: 'auth',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.getOrThrow<string>('AUTH_DATABASE_URL'),
        entities: [RefreshToken, RevokedFamily],
        synchronize: true,
        ssl: config.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
      }),
    }),
    TypeOrmModule.forFeature([RefreshToken, RevokedFamily], 'auth'),
    AuthenticationModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key: config.getOrThrow<string>('JWT_SECRET'),
          ttl: '15m',
        },
      }),
    }),
    AuthorizationModule.forRoot(),
    UsersModule,
  ],
  controllers: [AuthController, MeController],
  providers: [CredentialsService, JwtAuth, AdminPolicy, RefreshTokenStoreService],
  exports: [AdminPolicy],
})
export class AuthModule {}
