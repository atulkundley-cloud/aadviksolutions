import prisma from '../src/lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || 'Spice Star Manager';
  const restaurantName = process.env.SEED_RESTAURANT_NAME?.trim() || 'Spice Star Family Dhaba';

  if (!adminEmail || !adminPassword) {
    throw new Error(
      'SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set in .env before running db:seed. No hardcoded admin password is permitted.'
    );
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const user = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, passwordHash },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      platformRole: 'USER',
    },
  });

  const existingMembership = await prisma.businessMembership.findFirst({
    where: { userId: user.id, isActive: true },
    include: { business: true },
  });

  if (existingMembership) {
    console.log(`Admin already linked to business: ${existingMembership.business.name}`);
    return;
  }

  const business = await prisma.business.create({
    data: {
      name: restaurantName,
      tradeType: 'Family Restaurant & Dhaba',
      businessCategory: 'RESTAURANT',
      phone: '077133666336',
      address: 'Ring Road No. 1, Near Raipura Over Bridge, Raipur (CG)',
      currency: 'INR',
      memberships: {
        create: {
          userId: user.id,
          role: 'BUSINESS_OWNER',
          isActive: true,
        },
      },
      subscriptions: {
        create: {
          plan: 'GROWTH_PRO',
          status: 'ACTIVE',
          monthlyPrice: 0,
        },
      },
      restaurantConfig: {
        create: {
          subcategory: 'Restaurant',
          enableGst: true,
          defaultGstRate: 5,
          qrOrderingEnabled: true,
          qrMenuVisible: true,
          kotPrefix: 'KOT',
          orderPrefix: 'ORD',
        },
      },
      kitchenStations: {
        create: {
          name: 'Main Kitchen',
          isDefault: true,
        },
      },
    },
  });

  console.log(`Seeded Restaurant Business "${business.name}" for ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
