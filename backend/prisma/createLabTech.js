const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    const hospital =
        await prisma.hospital.findFirst();

    if (!hospital) {
        throw new Error("Hospital not found");
    }

    const hashedPassword =
        await bcrypt.hash("123456", 10);

    const labTech =
        await prisma.user.create({
            data: {
                hospitalId: hospital.id,
                fullName: "Lab Technician",
                email: "labtech@gmail.com",
                passwordHash: hashedPassword,
                role: "LAB_TECHNICIAN",
                phone: "9998887777"
            }
        });

    console.log(
        "Lab technician created:",
        labTech.id
    );
}

main()
    .catch((e) => {
        console.error(e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });