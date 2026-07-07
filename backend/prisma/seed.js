const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function main() {
    console.log("Seeding database...");

    // 1. Hospital
    const hospital = await prisma.hospital.create({
        data: {
            name: "Apollo Hospital",
            email: "apollo@gmail.com",
            phone: "9876543210",
            address: "Jubilee Hills",
            city: "Hyderabad",
            state: "Telangana",
            country: "India",
            pincode: "500033"
        }
    });

    console.log("Hospital created:", hospital.id);

    // 2. Department
    const department = await prisma.department.create({
        data: {
            hospitalId: hospital.id,
            name: "Cardiology",
            description: "Heart Department"
        }
    });

    console.log("Department created:", department.id);

    // 3. Doctor user
    const hashedPassword = await bcrypt.hash("123456", 10);

    const doctorUser = await prisma.user.create({
        data: {
            fullName: "Dr Ravi Kumar",
            email: "doctor@gmail.com",
            passwordHash: hashedPassword,
            role: "DOCTOR",
            hospitalId: hospital.id
        }
    });

    console.log("Doctor user created:", doctorUser.id);

    // 4. Doctor profile
    const doctor = await prisma.doctor.create({
        data: {
            userId: doctorUser.id,
            departmentId: department.id,
            licenseNumber: "DOC12345",
            specialization: "Cardiology",
            consultationFee: 500
        }
    });

    console.log("Doctor profile created:", doctor.id);

    // 5. Doctor schedule
    const schedule = await prisma.doctorSchedule.create({
        data: {
            doctorId: doctor.id,
            dayOfWeek: "MONDAY",
            startTime: new Date("2026-06-30T10:00:00Z"),
            endTime: new Date("2026-06-30T13:00:00Z"),
            slotDuration: 30
        }
    });

    console.log("Schedule created:", schedule.id);

    // 6. Appointment slots
    const slots = [
        ["10:00", "10:30"],
        ["10:30", "11:00"],
        ["11:00", "11:30"],
        ["11:30", "12:00"],
        ["12:00", "12:30"],
        ["12:30", "13:00"]
    ];

    for (const slot of slots) {
        const start = new Date(`2026-06-30T${slot[0]}:00Z`);
        const end = new Date(`2026-06-30T${slot[1]}:00Z`);

        await prisma.appointmentSlot.create({
            data: {
                doctorId: doctor.id,
                scheduleId: schedule.id,
                startTime: start,
                endTime: end,
                status: "AVAILABLE"
            }
        });
    }

    console.log("Appointment slots created");
}

main()
    .catch((e) => {
        console.error(e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });