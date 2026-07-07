const repo = require("./hospital.repository");
const prisma = require("../../config/db");

const getHospitals = async (city) => {
    if (city) {
        return repo.searchHospitals(city);
    }

    return repo.getAllHospitals();
};

const getHospital = async (hospitalId) => {
    const hospital =
        await repo.getHospitalById(hospitalId);

    if (!hospital) {
        throw new Error("Hospital not found");
    }

    const specialists =
        await repo.getHospitalSpecialists(hospitalId);

    return {
        ...hospital,

        generalBedsAvailable:
            hospital.bedCountGeneral -
            hospital.bedOccupiedGeneral,

        icuBedsAvailable:
            hospital.bedCountICU -
            hospital.bedOccupiedICU,

        emergencyBedsAvailable:
            hospital.bedCountEmergency -
            hospital.bedOccupiedEmergency,

        nicuBedsAvailable:
            hospital.bedCountNICU -
            hospital.bedOccupiedNICU,

        operationTheatreAvailable:
            hospital.operationTheatreTotal -
            hospital.operationTheatreOccupied,

        specialists:
            specialists.map(
                (doctor) =>
                    doctor.specialization
            )
    };
};

// NEW
const getMyHospital = async (userId) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    });

    if (!user || !user.hospitalId) {
        throw new Error(
            "Hospital admin not found"
        );
    }

    return repo.getHospitalById(
        user.hospitalId
    );
};

const updateHospitalProfile = async (
    userId,
    data
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    });

    if (!user || !user.hospitalId) {
        throw new Error("Hospital admin not found");
    }

    return repo.updateHospital(
        user.hospitalId,
        data
    );
};

const updateHospitalResources = async (
    userId,
    data
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId
        }
    });

    if (!user || !user.hospitalId) {
        throw new Error("Hospital admin not found");
    }

    const hospital =
        await repo.getHospitalById(
            user.hospitalId
        );

    if (
        data.bedOccupiedGeneral >
        hospital.bedCountGeneral
    ) {
        throw new Error(
            "Occupied general beds cannot exceed total"
        );
    }

    if (
        data.bedOccupiedICU >
        hospital.bedCountICU
    ) {
        throw new Error(
            "Occupied ICU beds cannot exceed total"
        );
    }

    if (
        data.bedOccupiedEmergency >
        hospital.bedCountEmergency
    ) {
        throw new Error(
            "Occupied emergency beds cannot exceed total"
        );
    }

    if (
        data.bedOccupiedNICU >
        hospital.bedCountNICU
    ) {
        throw new Error(
            "Occupied NICU beds cannot exceed total"
        );
    }

    if (
        data.operationTheatreOccupied >
        hospital.operationTheatreTotal
    ) {
        throw new Error(
            "Occupied operation theatres cannot exceed total"
        );
    }

    if (
        data.ambulanceAvailable >
        hospital.ambulanceTotal
    ) {
        throw new Error(
            "Available ambulances cannot exceed total"
        );
    }

    return repo.updateHospital(
        user.hospitalId,
        data
    );
};

/**
 * BUG 9 FIX — Nearby hospital search (Haversine formula)
 *
 * GET /hospitals/nearby?lat=&lng=&radius=  (radius in km, default 50)
 */
const findNearbyHospitals = async (lat, lng, radiusKm = 50) => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);

    if (isNaN(latNum) || isNaN(lngNum)) {
        throw new Error("lat and lng must be valid numbers");
    }

    // Fetch all hospitals that have coordinates set
    const hospitals = await repo.getHospitalsWithCoords();

    // Haversine distance in km
    const toRad = (deg) => (deg * Math.PI) / 180;
    const haversine = (lat1, lon1, lat2, lon2) => {
        const R = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    };

    return hospitals
        .map((h) => ({
            ...h,
            distanceKm: parseFloat(
                haversine(latNum, lngNum, h.latitude, h.longitude).toFixed(2)
            )
        }))
        .filter((h) => h.distanceKm <= radiusKm)
        .sort((a, b) => a.distanceKm - b.distanceKm);
};

module.exports = {
    getHospitals,
    getHospital,
    getMyHospital,
    updateHospitalProfile,
    updateHospitalResources,
    findNearbyHospitals
};