const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    const hashedPassword = await bcrypt.hash("123456", 10);

    // use your existing hospital id
    const hospitalId = "9283db77-adae-462c-b476-0013bbe1f6bd";

    const existingUser = await prisma.user.findUnique({
        where: {
            email: "pharmacist@gmail.com"
        }
    });

    if (existingUser) {
        console.log("Pharmacist already exists");
        return;
    }

    const pharmacist = await prisma.user.create({
        data: {
            hospitalId,
            fullName: "Pharmacist User",
            email: "pharmacist@gmail.com",
            passwordHash: hashedPassword,
            role: "PHARMACIST",
            phone: "9997776666",
            isActive: true
        }
    });

    console.log("Pharmacist created successfully");
    console.log(pharmacist);
}

main()
    .catch((error) => {
        console.error(error);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });