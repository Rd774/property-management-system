import 'dotenv/config';
import prisma from '../config/prisma.js';

const SAMPLE_PROPERTIES = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: '4-Bedroom Contemporary Detached Duplex in Lekki Phase 1',
    description:
      'Well-finished 4-bedroom detached duplex featuring a spacious living area, fitted kitchen with island, walk-in closets, boys quarters, and paved parking for three vehicles in a gated estate.',
    price: 260000000,
    location: 'Lekki Phase 1, Lagos',
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: '3-Bedroom Serviced Apartment in Ikeja GRA',
    description:
      'Modern 3-bedroom apartment located in a quiet, tree-lined close in Ikeja GRA. Includes 24-hour power backup, treated water supply, elevator access, and dedicated covered parking.',
    price: 135000000,
    location: 'Ikeja GRA, Lagos',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: '2-Bedroom Smart Flat near Sabo, Yaba',
    description:
      'Bright 2-bedroom apartment tailored for young professionals and tech commuters. Features open-plan living, fiber-ready conduits, modern cabinetry, and quick access to Third Mainland Bridge.',
    price: 68000000,
    location: 'Yaba, Lagos',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    title: '3-Bedroom Renovated Terrace House in Surulere',
    description:
      'Newly renovated 3-bedroom terrace home on a serene residential street off Bode Thomas. Offers generous bedrooms, modern sanitary wares, a private courtyard, and reliable neighborhood security.',
    price: 85000000,
    location: 'Surulere, Lagos',
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    title: '4-Bedroom Semi-Detached Home in Ajah',
    description:
      'Family-friendly 4-bedroom semi-detached duplex in a secure estate along the Lekki-Epe corridor. Features all-ensuite rooms, stamped concrete compound, and nearby schools and shopping plazas.',
    price: 110000000,
    location: 'Ajah, Lagos',
    images: [
      'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    title: '3-Bedroom Luxury Waterfront Penthouse in Victoria Island',
    description:
      'Executive 3-bedroom penthouse overlooking the lagoon in Victoria Island. Equipped with floor-to-ceiling windows, private terrace, swimming pool access, gym facilities, and 24-hour concierge.',
    price: 380000000,
    location: 'Victoria Island, Lagos',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

async function findExistingAdmin() {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (configuredEmail) {
    const adminByEmail = await prisma.user.findFirst({
      where: { email: configuredEmail, role: 'ADMIN' },
      select: { id: true },
    });
    if (adminByEmail) {
      return adminByEmail;
    }
  }

  return prisma.user.findFirst({
    where: { role: 'ADMIN' },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });
}

async function seedProperties() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run property seed script in production.');
    process.exitCode = 1;
    return;
  }

  const admin = await findExistingAdmin();

  if (!admin) {
    console.error('No ADMIN user found. Run "npm run seed:admin" first.');
    process.exitCode = 1;
    return;
  }

  for (const property of SAMPLE_PROPERTIES) {
    await prisma.property.upsert({
      where: { id: property.id },
      update: {
        title: property.title,
        description: property.description,
        price: property.price,
        location: property.location,
        images: property.images,
        createdById: admin.id,
      },
      create: {
        id: property.id,
        title: property.title,
        description: property.description,
        price: property.price,
        location: property.location,
        images: property.images,
        createdById: admin.id,
      },
    });
  }

  console.log(`Seeded ${SAMPLE_PROPERTIES.length} sample properties (adminId: ${admin.id}).`);
}

seedProperties()
  .catch((error) => {
    console.error('Failed to seed properties:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
