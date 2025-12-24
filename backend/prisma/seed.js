const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Seeding...");

  // 1. Clean previous data (Optional - be careful in production!)
  await prisma.orderItem.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.vendorProfile.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Database Cleaned.");

  // 2. Create a Vendor User
  const vendorUser = await prisma.user.create({
    data: {
      mobile: "9999999999",
      name: "Sathvik Organics",
      email: "vendor@shaaka.in",
      role: "VENDOR",
    },
  });

  console.log("✅ Vendor User Created:", vendorUser.name);

  // 3. Create an Address for the Vendor
  const vendorAddress = await prisma.address.create({
    data: {
      userId: vendorUser.id,
      tag: "Store",
      street: "123 Green Street",
      city: "Hyderabad",
      pincode: "500001",
      latitude: 17.3850,
      longitude: 78.4867,
    },
  });

  // 4. Create the Vendor Profile
  const vendorProfile = await prisma.vendorProfile.create({
    data: {
      userId: vendorUser.id,
      storeName: "Sathvik's Organic Farm",
      isApproved: true,
      addressId: vendorAddress.id,
    },
  });

  console.log("✅ Vendor Profile Created:", vendorProfile.storeName);

  // 5. Create Product 1: Tomato
  const tomato = await prisma.product.create({
    data: {
      vendorId: vendorProfile.id,
      name: { en: "Organic Tomato", te: "Tamota" }, // JSON Data
      description: "Fresh farm-picked red tomatoes.",
      category: "Vegetables",
      constituents: "Vitamin C, K, Potassium",
      images: [
        "https://upload.wikimedia.org/wikipedia/commons/8/89/Tomato_je.jpg" // Dummy Image
      ],
      variants: {
        create: [
          { unit: "500g", price: 40, mrp: 50, stock: 100 },
          { unit: "1kg", price: 75, mrp: 100, stock: 50 },
        ],
      },
    },
  });

  // 6. Create Product 2: Potato
  const potato = await prisma.product.create({
    data: {
      vendorId: vendorProfile.id,
      name: { en: "Fresh Potato", te: "Bangala Dumpa" },
      description: "Starch-rich organic potatoes.",
      category: "Vegetables",
      constituents: "Carbohydrates, Fiber",
      images: [
        "https://upload.wikimedia.org/wikipedia/commons/a/ab/Patates.jpg"
      ],
      variants: {
        create: [
          { unit: "1kg", price: 50, mrp: 60, stock: 200 },
        ],
      },
    },
  });

  console.log("✅ Products Created: Tomato & Potato");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });