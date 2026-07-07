const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    const email = "superadmin@medconnect.com";
    const password = "SuperAdmin@123";

    console.log("Checking if SUPER_ADMIN user already exists...");
    const existingUser = await prisma.user.findUnique({
        where: { email }
    });

    if (existingUser) {
        console.log(`User with email "${email}" already exists. Role: ${existingUser.role}. Skipping duplicate seed.`);
        return;
    }

    console.log("Hashing password...");
    const passwordHash = await bcrypt.hash(password, 10);

    console.log("Creating SUPER_ADMIN user record...");
    const user = await prisma.user.create({
        data: {
            fullName: "Super Admin",
            email,
            passwordHash,
            role: "SUPER_ADMIN",
            isActive: true
        }
    });

    console.log("SUPER_ADMIN seeded successfully!");
    console.log(`ID: ${user.id}`);
    console.log(`Email: ${user.email}`);
}

main()
    .catch((e) => {
        console.error("Error seeding SUPER_ADMIN:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
