import { Controller, Get, NotFoundException, Param, ParseIntPipe, Patch, Body } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { z } from 'zod';
import { AdminPolicy } from '../auth/admin.policy.js';
import { UsersRepository } from './users.repository.js';

const updateRoleSchema = z.object({
  role: z.enum(['admin', 'user']),
});

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersRepository) {}

  @Can(AdminPolicy, 'manage')
  @Get()
  async findAll() {
    return this.users.findAll();
  }

  @Can(AdminPolicy, 'manage')
  @Patch(':id/role')
  async updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: updateRoleSchema }) body: z.infer<typeof updateRoleSchema>,
  ) {
    const user = await this.users.updateRole(id, body.role);
    if (!user) throw new NotFoundException('User not found');
    return { id: user.id, email: user.email, role: user.role };
  }
}
