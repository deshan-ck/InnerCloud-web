import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const categoryToSearch = "Graphic Design";

    const query = {
        where: {
            AND: [
                { category: { contains: categoryToSearch, mode: "insensitive" } }
            ]
        }
    };

    const result = await prisma.gigs.findMany(query);
    console.log("--- SEARCH RESULT FOR 'Graphic Design' ---");
    console.log(JSON.stringify(result, null, 2));

    const query2 = {
        where: {
            category: { contains: "Graphic", mode: "insensitive" }
        }
    };
    const result2 = await prisma.gigs.findMany(query2);
    console.log("--- SEARCH RESULT FOR 'Graphic' ---");
    console.log(JSON.stringify(result2, null, 2));
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect());
