import { PasswordHasher } from '@nestjs/authentication';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { admin } from '@/identities/permission.js';
import { RoleRepository } from '@/identities/roles/api/repository.js';
import { UserRepository } from '@/identities/users/api/repository.js';
import modules from '@g/api/modules.js';

@Module({
  imports: modules,
  controllers: [],
  providers: [],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const roleRepository = app.get(RoleRepository);
    const adminRole = await roleRepository.create({
      code: admin,
      name: '管理员',
      desc: {},
    });
    await roleRepository.grant.replace(adminRole, [
      {
        code: admin,
        active: true,
      },
    ]);
    await roleRepository.create({
      code: 'member',
      name: '成员',
      desc: {},
    });
    const userRepository = app.get(UserRepository);
    const hasher = app.get(PasswordHasher);
    const adminUser = await userRepository.create({
      email: 'sairp@secyud.com',
      name: 'Admin',
      avatar: 'favicon.svg',
      verified: true,
    });

    const hash = await hasher.hash(process.env.ADMIN_PASSWORD!);
    await userRepository.token.setHash(adminUser.id, hash);
    await userRepository.roles.set(adminUser, adminRole, true);
  } finally {
    await app.close();
  }
}

bootstrap();
