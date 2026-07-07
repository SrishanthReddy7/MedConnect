import { useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";

function PatientProtectedRoute() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");
    let isValid = true;

    if (!token || !userJson) {
        isValid = false;
    } else {
        try {
            const user = JSON.parse(userJson);
            if (!user || user.role !== "PATIENT") {
                isValid = false;
            }
        } catch {
            isValid = false;
        }
    }

    useEffect(() => {
        const checkAuth = () => {
            const t = localStorage.getItem("token");
            const u = localStorage.getItem("user");
            let valid = true;
            if (!t || !u) {
                valid = false;
            } else {
                try {
                    const parsed = JSON.parse(u);
                    if (!parsed || parsed.role !== "PATIENT") {
                        valid = false;
                    }
                } catch {
                    valid = false;
                }
            }
            if (!valid) navigate("/", { replace: true });
        };

        window.addEventListener("popstate", checkAuth);
        window.addEventListener("pageshow", checkAuth);
        checkAuth();

        return () => {
            window.removeEventListener("popstate", checkAuth);
            window.removeEventListener("pageshow", checkAuth);
        };
    }, [navigate]);

    if (!isValid) return <Navigate to="/" replace />;
    return <Outlet />;
}

export default PatientProtectedRoute;
