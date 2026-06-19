import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.log("\n❌ Error: Missing user email.");
    console.log("Usage: node unlock-user.js <email>");
    console.log("Example: node unlock-user.js admin@innercloud.com\n");
    process.exit(1);
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.error(`\n❌ Error: User with email ${email} not found.`);
      process.exit(1);
    }

    console.log(`Unlocking account for ${email}...`);

    const updated = await prisma.user.update({
      where: { email },
      data: {
        failedLoginAttempts: 0,
        accountLockedUntil: null,
        accountStatus: user.accountStatus === "PENDING_VERIFICATION" ? "ACTIVE" : user.accountStatus, // Ensure status is active
      },
    });

    console.log(`\n🎉 Success! Account for ${email} has been unlocked.`);
    console.log(`- Failed Login Attempts Reset: 0`);
    console.log(`- Account Locked Until Cleared: null\n`);

  } catch (error) {
    console.error("❌ Failed to unlock user account:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
