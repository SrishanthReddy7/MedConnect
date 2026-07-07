const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    console.log("Starting MedConnect staff seed...\n");

    const hospital = await prisma.hospital.findFirst();

    if (!hospital) {
        console.error(
            "❌  No hospital found. Run the main seed first (node prisma/seed.js)."
        );
        process.exit(1);
    }

    console.log(`✔  Using hospital: ${hospital.name} (${hospital.id})`);

    const passwordHash = await bcrypt.hash("Password@123", 10);

    // PHARMACIST
    const pharmacistEmail = "pharmacist@medconnect.com";
    const existingPharmacist = await prisma.user.findUnique({
        where: { email: pharmacistEmail }
    });

    if (existingPharmacist) {
        console.log("ℹ  Pharmacist already exists — skipping.");
    } else {
        await prisma.user.create({
            data: {
                fullName: "Sarah Patel",
                email: pharmacistEmail,
                passwordHash,
                role: "PHARMACIST",
                phone: "+91-9000000001",
                hospitalId: hospital.id,
                isActive: true
            }
        });
        console.log("✔  Pharmacist created → pharmacist@medconnect.com / Password@123");
    }

    // LAB_TECHNICIAN
    const labTechEmail = "labtech@medconnect.com";
    const existingLabTech = await prisma.user.findUnique({
        where: { email: labTechEmail }
    });

    if (existingLabTech) {
        console.log("ℹ  Lab technician already exists — skipping.");
    } else {
        await prisma.user.create({
            data: {
                fullName: "Ravi Technician",
                email: labTechEmail,
                passwordHash,
                role: "LAB_TECHNICIAN",
                phone: "+91-9000000002",
                hospitalId: hospital.id,
                isActive: true
            }
        });
        console.log("✔  Lab technician created → labtech@medconnect.com / Password@123");
    }

    console.log("\nStaff seed complete. ✅");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
