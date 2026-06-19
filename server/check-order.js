import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function testFilesAndRevisions(id) {
  try {
    console.log(`Querying orderFile.findMany for orderId=${id}...`);
    const files = await prisma.orderFile.findMany({
      where: { orderId: parseInt(id) },
      include: {
        uploader: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        }
      },
      orderBy: { uploadedAt: "desc" },
    });
    console.log(`=> Success. Found ${files.length} files.`);

    console.log(`Querying revision.findMany for orderId=${id}...`);
    const revisions = await prisma.revision.findMany({
      where: { orderId: parseInt(id) },
      include: {
        requester: {
          select: {
            id: true,
            fullName: true,
            username: true,
          }
        }
      },
      orderBy: { requestedAt: "desc" },
    });
    console.log(`=> Success. Found ${revisions.length} revisions.`);
  } catch (error) {
    console.error("=> Query failed:", error);
  }
}

async function run() {
  await testFilesAndRevisions(31);
  await prisma.$disconnect();
}

run();
