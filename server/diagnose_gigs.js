import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const gigs = await prisma.gigs.findMany({
        select: {
            id: true,
            title: true,
            category: true,
        },
    });
    console.log("--- START GIG DATA ---");
    gigs.forEach(g => {
        console.log(`ID: ${g.id} | Title: "${g.title}" | Category: "${g.category}"`);
    });
    console.log("--- END GIG DATA ---");
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect());
