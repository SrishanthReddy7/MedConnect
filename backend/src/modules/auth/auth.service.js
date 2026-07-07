const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const prisma = require("../../config/db");

const registerUser = async (data) => {
    const { fullName, email, password, role, phone } = data;

    // Validate role
    if (role !== "PATIENT") {
        throw new Error("Only patient self-registration is allowed");
    }

    const existingUser = await prisma.user.findUnique({
        where: { email },
    });

    if (existingUser) {
        throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // If role is PATIENT
    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            passwordHash: hashedPassword,
            role,
            phone: phone || null,
            hospitalId: null // patients do not belong to a specific hospital user list
        },
    });

    await prisma.patient.create({
        data: {
            userId: user.id
        }
    });

    const { passwordHash, ...safeUser } = user;
    return safeUser;
};

const loginUser = async ({ email, password }) => {
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        throw new Error("User not found");
    }

    // NEW: block deactivated accounts
    if (!user.isActive) {
        throw new Error("Account is deactivated");
    }

    const isMatch = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isMatch) {
        throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
        {
            id: user.id,
            role: user.role,
            hospitalId: user.hospitalId
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

    const { passwordHash, ...safeUser } = user;

    return {
        user: safeUser,
        token
    };
};

const updateProfile = async (
    userId,
    { fullName, phone }
) => {
    const updatedUser = await prisma.user.update({
        where: {
            id: userId
        },
        data: {
            fullName,
            phone
        }
    });

    const { passwordHash, ...safeUser } = updatedUser;

    return safeUser;
};

module.exports = {
    registerUser,
    loginUser,
    updateProfile
};