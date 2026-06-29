// prisma/seed.ts
import { PrismaClient, Role, OrderStatus, VerificationStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  // Clean database
  await prisma.verificationRequest.deleteMany();
  await prisma.chatMessage.deleteMany();
  await prisma.chatRoom.deleteMany();
  await prisma.review.deleteMany();
  await prisma.bid.deleteMany();
  await prisma.request.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.service.deleteMany();
  await prisma.user.deleteMany();

  // Hash password
  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Create Users
  const alexBuyer = await prisma.user.create({
    data: {
      name: 'Alex Mercer',
      email: 'alex@university.edu',
      password: hashedPassword,
      role: Role.BUYER,
      balance: 500.0,
      isVerified: false
    }
  });

  const sarahSeller = await prisma.user.create({
    data: {
      name: 'Sarah Jenkins',
      email: 'sarah@university.edu',
      password: hashedPassword,
      role: Role.SELLER,
      balance: 100.0,
      isVerified: true
    }
  });

  const johnProvider = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@university.edu',
      password: hashedPassword,
      role: Role.PROVIDER,
      balance: 150.0,
      isVerified: true
    }
  });

  const emmaAdmin = await prisma.user.create({
    data: {
      name: 'Emma Watson',
      email: 'emma@university.edu',
      password: hashedPassword,
      role: Role.ADMIN,
      balance: 0.0,
      isVerified: true
    }
  });

  console.log('Demo users created.');

  // 2. Create Products (5 listings)
  const productsData = [
    {
      title: 'Organic Chemistry Study Guide',
      description: 'Includes 2025 textbooks, handwritten summaries, and past exam sheets. Clean, no highlights.',
      price: 25.0,
      imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=300',
      category: 'Books',
      sellerId: sarahSeller.id
    },
    {
      title: 'Dorm Room Microwave (800W)',
      description: 'Compact 800W digital microwave. Works perfectly, only used for one semester. Selling because I am graduating.',
      price: 45.0,
      imageUrl: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&q=80&w=300',
      category: 'Hostel essentials',
      sellerId: sarahSeller.id
    },
    {
      title: 'Noise-Cancelling Headphones',
      description: 'Active noise-cancelling headphones, perfect for studying in the crowded campus library. 30h battery.',
      price: 75.0,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=300',
      category: 'Electronics',
      sellerId: sarahSeller.id
    },
    {
      title: 'University Hoody (Large)',
      description: 'Official university branded hoody, deep green color. Worn twice, practically brand new.',
      price: 30.0,
      imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=300',
      category: 'Fashion',
      sellerId: sarahSeller.id
    },
    {
      title: 'Hostel Desk LED Lamp',
      description: 'USB-powered LED desk lamp with 3 brightness modes and flexible neck. Includes wireless phone charger base.',
      price: 15.0,
      imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=300',
      category: 'Gadgets',
      sellerId: sarahSeller.id
    }
  ];

  for (const item of productsData) {
    await prisma.product.create({ data: item });
  }

  console.log('5 Products created.');

  // 3. Create Services (3 listings)
  const servicesData = [
    {
      title: 'Calculus I & II Exam Prep Tutoring',
      description: 'Senior mathematics student offering 1-on-1 tutoring. Explaining limits, integrals, and series. Held at library or Zoom.',
      price: 20.0,
      category: 'Tutoring',
      providerId: johnProvider.id
    },
    {
      title: 'Express Laundry (Wash, Dry, Fold)',
      description: 'Drop your laundry bag at Hostel Block B lobby on Monday, get them clean, dry and folded on Tuesday afternoon.',
      price: 10.0,
      category: 'Laundry',
      providerId: johnProvider.id
    },
    {
      title: 'Next.js & React Coding Assistance',
      description: 'Stuck with your web development course project? I can help you debug React states, Next.js routing, or database connection.',
      price: 30.0,
      category: 'Coding help',
      providerId: johnProvider.id
    }
  ];

  for (const item of servicesData) {
    await prisma.service.create({ data: item });
  }

  console.log('3 Services created.');

  // 4. Create Requests (3 listings)
  const req1 = await prisma.request.create({
    data: {
      title: 'Looking for a hostel mini-fridge',
      description: 'Need a cheap, small mini-fridge for my dorm room in Hostel C. Must be working and clean. Budget is around $80.',
      category: 'Hostel essentials',
      budget: 80.0,
      userId: alexBuyer.id
    }
  });

  const req2 = await prisma.request.create({
    data: {
      title: 'Need a photographer for graduation portraits',
      description: 'Looking for a student photographer to take basic graduation photos on campus next Saturday. 1-hour session.',
      category: 'Photography',
      budget: 50.0,
      userId: alexBuyer.id
    }
  });

  const req3 = await prisma.request.create({
    data: {
      title: 'Thermodynamics tutor urgently needed',
      description: 'Struggling with entropy and thermodynamic cycles. Need 2 hours of prep before the final exam on Wednesday.',
      category: 'Tutoring',
      budget: 40.0,
      userId: alexBuyer.id
    }
  });

  console.log('3 Requests created.');

  // 5. Create some sample bids on requests
  await prisma.bid.create({
    data: {
      requestId: req1.id,
      amount: 75.0,
      sellerId: sarahSeller.id,
      message: 'I have a 90L mini-fridge that is clean and fully working. I can deliver it to Hostel C entrance today.'
    }
  });

  await prisma.bid.create({
    data: {
      requestId: req3.id,
      amount: 40.0,
      sellerId: johnProvider.id,
      message: 'I passed Thermodynamics with an A- last semester. I am free to tutor you on Monday or Tuesday evening.'
    }
  });

  // 6. Create a verification request
  await prisma.verificationRequest.create({
    data: {
      userId: alexBuyer.id, // Alex wants to be a seller too!
      studentId: 'STU-2026-9843',
      schoolEmail: 'alex.mercer@university.edu',
      phone: '+1 555-019-2834',
      status: VerificationStatus.PENDING
    }
  });

  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
