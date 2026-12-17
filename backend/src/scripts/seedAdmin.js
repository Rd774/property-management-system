import 'dotenv/config';
import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';

const SALT_ROUNDS = 12;

async function seedAdmin() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run admin seed script in production.');
    process.exitCode = 1;
    return;
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || 'System Admin';

  if (!adminEmail || !adminPassword) {
    console.error('Missing required environment variables: ADMIN_EMAIL and ADMIN_PASSWORD.');
    process.exitCode = 1;
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, SALT_ROUNDS);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      password: hashedPassword,
      role: 'ADMIN',
    },
    create: {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
    },
    select: {
      id: true,
      role: true,
    },
  });

  console.log(`Admin account ready (id: ${admin.id}, role: ${admin.role})`);
}

seedAdmin()
  .catch((error) => {
    console.error('Failed to seed admin account:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
