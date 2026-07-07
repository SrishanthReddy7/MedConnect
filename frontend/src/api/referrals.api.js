import axiosInstance from "./axios";

// Patient: consent list
export const getMyConsents = async () => {
    const response = await axiosInstance.get("/consents");
    return response.data;
};

// Patient: grant consent
export const grantConsent = async (data) => {
    const response = await axiosInstance.post("/consents", data);
    return response.data;
};

// Patient: revoke consent
export const revokeConsent = async (consentId) => {
    const response = await axiosInstance.patch(
        `/consents/${consentId}/revoke`
    );
    return response.data;
};

// Patient: view audit trail for a specific consent
export const getConsentAudit = async (consentId) => {
    const response = await axiosInstance.get(
        `/consents/audit/${consentId}`
    );
    return response.data;
};

// Patient: referral list
export const getMyReferrals = async () => {
    const response = await axiosInstance.get("/referrals/my");
    return response.data;
};

// Patient: hospital list (optional city filter)
export const getHospitals = async (city) => {
    const params = city ? { city } : {};
    const response = await axiosInstance.get("/hospitals", {
        params
    });
    return response.data;
};

// Patient: hospital detail + bed status
export const getHospital = async (hospitalId) => {
    const response = await axiosInstance.get(
        `/hospitals/${hospitalId}`
    );
    return response.data;
};

// Doctor: referrals (sent + received)
export const getDoctorReferrals = async () => {
    const response = await axiosInstance.get("/referrals/doctor");
    return response.data;
};

// Doctor: create referral
export const createReferral = async (data) => {
    const response = await axiosInstance.post("/referrals", data);
    return response.data;
};

// Doctor: accept referral
export const acceptReferral = async (referralId) => {
    const response = await axiosInstance.patch(
        `/referrals/${referralId}/accept`
    );
    return response.data;
};

// Doctor: reject referral
export const rejectReferral = async (referralId) => {
    const response = await axiosInstance.patch(
        `/referrals/${referralId}/reject`
    );
    return response.data;
};

// Doctor: complete referral
export const completeReferral = async (referralId) => {
    const response = await axiosInstance.patch(
        `/referrals/${referralId}/complete`
    );
    return response.data;
};
