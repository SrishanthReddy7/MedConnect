const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    const hospital =
        await prisma.hospital.findFirst();

    if (!hospital) {
        throw new Error("Hospital not found");
    }

    const department =
        await prisma.department.findFirst();

    if (!department) {
        throw new Error("Department not found");
    }

    const hashedPassword =
        await bcrypt.hash("123456", 10);

    // Create doctor user
    const doctorUser =
        await prisma.user.create({
            data: {
                hospitalId: hospital.id,
                fullName: "Dr Mehta",
                email: "doctor2@gmail.com",
                passwordHash: hashedPassword,
                role: "DOCTOR",
                phone: "9876501111"
            }
        });

    console.log(
        "Doctor user created:",
        doctorUser.id
    );

    // Create doctor profile
    const doctor =
        await prisma.doctor.create({
            data: {
                userId: doctorUser.id,
                departmentId: department.id,
                licenseNumber: "DOC67890",
                specialization: "Neurology",
                consultationFee: 1000,
                qualification:
                    "MBBS, DM Neurology",
                experienceYears: 12,
                bio: "Senior neurologist"
            }
        });

    console.log(
        "Doctor profile created:",
        doctor.id
    );
}

main()
    .catch((e) => {
        console.error(e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });