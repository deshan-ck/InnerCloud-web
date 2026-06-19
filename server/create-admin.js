import { PrismaClient } from "@prisma/client";
import { genSalt, hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];
  const password = process.argv[3];
  const fullName = process.argv[4] || "System Admin";

  if (!email || !password) {
    console.log("\n❌ Error: Missing credentials.");
    console.log("Usage: node create-admin.js <email> <password> [fullName]");
    console.log("Example: node create-admin.js admin@innercloud.com Password123! \"System Admin\"\n");
    process.exit(1);
  }

  try {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.error(`\n❌ Error: A user with email ${email} already exists in the database.`);
      process.exit(1);
    }

    console.log(`Creating admin account for ${email}...`);

    const salt = await genSalt(10);
    const hashedPassword = await hash(password, salt);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName,
        username: email.split("@")[0],
        role: "ADMIN",
        isEmailVerified: true,
        accountStatus: "ACTIVE",
        isProfileInfoSet: true,
      },
    });

    console.log(`\n🎉 Success! Admin user created successfully.`);
    console.log(`- ID: ${user.id}`);
    console.log(`- Email: ${user.email}`);
    console.log(`- Role: ${user.role}`);
    console.log(`- Account Status: ${user.accountStatus}\n`);

  } catch (error) {
    console.error("❌ Failed to create admin user:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
