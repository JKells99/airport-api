import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { z } from 'zod';
import { CredentialsService } from './credentials.service.js';
import type { User } from '../users/user.entity.js';

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

type Credentials = z.infer<typeof credentialsSchema>;

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly tokens: TokenService,
  ) {}

  @Post('register')
  async register(@Body({ schema: credentialsSchema }) body: Credentials) {
    const user = await this.credentials.register(body.email, body.password);
    return { id: user.id, email: user.email };
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body({ schema: credentialsSchema }) body: Credentials) {
    const user = await this.credentials.verify(body.email, body.password);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    return this.tokens.issue(String(user.id), { method: 'password' });
  }
}

@Controller('auth')
export class MeController {
  @Get('me')
  @Can.Anyone()
  me(@CurrentUser() user: User) {
    return { id: user.id, email: user.email, role: user.role };
  }
}
