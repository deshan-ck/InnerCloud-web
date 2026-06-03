import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const updated = await prisma.gigs.updateMany({
        where: {
            title: { contains: "graphic design", mode: "insensitive" },
            category: { not: "Graphic Design" }
        },
        data: {
            category: "Graphic Design"
        }
    });
    console.log(`Updated ${updated.count} gigs to 'Graphic Design' category.`);
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect());
