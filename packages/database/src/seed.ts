import { prisma, TableLocation, TableStatus } from './index';
import { computeReservationWindow } from './reservation-window';

async function seed() {
  console.log('🌱 Seeding database...');

  // Wipe existing data — safe for development only
  await prisma.reservation.deleteMany();
  await prisma.table.deleteMany();

  const tables = await prisma.table.createMany({
    data: [
      { number: 1,  capacity: 2,  location: TableLocation.INDOOR },
      { number: 2,  capacity: 2,  location: TableLocation.INDOOR },
      { number: 3,  capacity: 4,  location: TableLocation.INDOOR },
      { number: 4,  capacity: 4,  location: TableLocation.INDOOR },
      { number: 5,  capacity: 6,  location: TableLocation.INDOOR },
      { number: 6,  capacity: 8,  location: TableLocation.INDOOR },
      { number: 7,  capacity: 4,  location: TableLocation.OUTDOOR },
      { number: 8,  capacity: 4,  location: TableLocation.OUTDOOR },
      { number: 9,  capacity: 2,  location: TableLocation.BAR },
      { number: 10, capacity: 2,  location: TableLocation.BAR },
      { number: 11, capacity: 8,  location: TableLocation.PRIVATE },
    ],
  });

  console.log(`✅ Created ${tables.count} tables`);

  // Seed one reservation to verify the constraint
  const table3 = await prisma.table.findUnique({ where: { number: 3 } });
  if (table3) {
    await prisma.reservation.create({
      data: {
        tableId:      table3.id,
        customerName: 'Priya Mehta',
        partySize:    3,
        ...computeReservationWindow(new Date('2026-11-01T19:00:00+05:30'), 3),
      },
    });
    console.log('✅ Created sample reservation');
  }

  console.log('🎉 Seed complete');
}

seed()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
