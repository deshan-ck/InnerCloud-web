import { PrismaClient } from "@prisma/client";
import fs from "fs";

const prisma = new PrismaClient();

async function main() {
    const gigs = await prisma.gigs.findMany();
    console.log(`Found ${gigs.length} gigs`);
    const data = JSON.stringify(gigs, null, 2);
    fs.writeFileSync("gigs_utf8.json", data, "utf8");
    console.log("Dumped to gigs_utf8.json");
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect());
