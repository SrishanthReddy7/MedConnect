import { useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";

function LabTechProtectedRoute() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");
    let isValid = true;

    if (!token || !userJson) {
        isValid = false;
    } else {
        try {
            const user = JSON.parse(userJson);
            if (!user || user.role !== "LAB_TECHNICIAN") isValid = false;
        } catch {
            isValid = false;
        }
    }

    useEffect(() => {
        const check = () => {
            const t = localStorage.getItem("token");
            const u = localStorage.getItem("user");
            if (!t || !u) return navigate("/", { replace: true });
            try {
                const parsed = JSON.parse(u);
                if (!parsed || parsed.role !== "LAB_TECHNICIAN")
                    navigate("/", { replace: true });
            } catch {
                navigate("/", { replace: true });
            }
        };
        window.addEventListener("popstate", check);
        window.addEventListener("pageshow", check);
        return () => {
            window.removeEventListener("popstate", check);
            window.removeEventListener("pageshow", check);
        };
    }, [navigate]);

    if (!isValid) return <Navigate to="/" replace />;
    return <Outlet />;
}

export default LabTechProtectedRoute;
