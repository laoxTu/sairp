import { PasswordHasher } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import modules from '@/generated/api/modules.js';
import { RolesRepository } from '@/identities/roles/api/repository.js';
import { UsersRepository } from '@/identities/users/api/repository.js';

@Module({
  imports: modules,
  controllers: [],
  providers: [],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const roleRepository = app.get(RolesRepository);
    const admin = await roleRepository.create({
      code: 'admin',
      name: '管理员',
      desc: {},
    });
    await roleRepository.grant.replace(admin, [
      {
        code: 'admin',
        active: true,
      },
    ]);
    await roleRepository.create({
      code: 'member',
      name: '成员',
      desc: {},
    });
    const userRepository = app.get(UsersRepository);
    const hasher = app.get(PasswordHasher);
    const sairp = await userRepository.create({
      email: 'sairp@secyud.com',
      name: 'Admin',
      avatar: 'favicon.svg',
      verified: true,
    });

    const hash = await hasher.hash(process.env.ADMIN_PASSWORD!);
    await userRepository.token.setHash(sairp.id, hash);
    await userRepository.roles.set(sairp, admin, true);
  } finally {
    await app.close();
  }
}

bootstrap();
