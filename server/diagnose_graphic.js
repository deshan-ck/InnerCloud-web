import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const gigs = await prisma.gigs.findMany({
        where: {
            OR: [
                { title: { contains: "Graphic", mode: "insensitive" } },
                { category: { contains: "Graphic", mode: "insensitive" } }
            ]
        }
    });
    console.log("--- START TARGETED GIG DATA ---");
    console.log(JSON.stringify(gigs, null, 2));
    console.log("--- END TARGETED GIG DATA ---");
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect());
