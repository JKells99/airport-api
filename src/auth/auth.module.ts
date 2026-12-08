import './authentication.types.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule } from '@nestjs/authentication';
import { AuthorizationModule } from '@nestjs/authorization';
import { UsersModule } from '../users/users.module.js';
import { CredentialsService } from './credentials.service.js';
import { JwtAuth } from './jwt-auth.provider.js';
import { AuthController, MeController } from './auth.controller.js';
import { AdminPolicy } from './admin.policy.js';

@Module({
  imports: [
    ConfigModule,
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
  providers: [CredentialsService, JwtAuth, AdminPolicy],
  exports: [AdminPolicy],
})
export class AuthModule {}
