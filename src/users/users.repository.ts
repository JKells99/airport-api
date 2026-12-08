import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity.js';

@Injectable()
export class UsersRepository {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}

  async create(email: string, passwordHash: string): Promise<User> {
    const user = this.repo.create({ email, passwordHash });
    return this.repo.save(user);
  }

  async findById(id: number): Promise<User | null> {
    return this.repo.findOneBy({ id });
  }

  async findCredentials(email: string): Promise<{ user: User; passwordHash: string } | null> {
    const row = await this.repo
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
    if (!row) return null;
    const { passwordHash, ...rest } = row;
    return { user: rest as User, passwordHash };
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.repo.update(id, { passwordHash });
  }

  async findAll(): Promise<User[]> {
    return this.repo.find();
  }

  async updateRole(id: number, role: string): Promise<User | null> {
    await this.repo.update(id, { role });
    return this.repo.findOneBy({ id });
  }
}
