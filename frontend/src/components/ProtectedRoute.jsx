import { useEffect } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";

function ProtectedRoute() {
    const navigate = useNavigate();

    // Check auth on every single render
    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");
    let isValid = true;

    if (!token || !userJson) {
        isValid = false;
    } else {
        try {
            const user = JSON.parse(userJson);
            if (!user || user.role !== "HOSPITAL_ADMIN") {
                isValid = false;
            }
        } catch {
            isValid = false;
        }
    }

    useEffect(() => {
        const checkAuth = () => {
            const currentToken = localStorage.getItem("token");
            const currentUserJson = localStorage.getItem("user");
            let valid = true;
            if (!currentToken || !currentUserJson) {
                valid = false;
            } else {
                try {
                    const user = JSON.parse(currentUserJson);
                    if (!user || user.role !== "HOSPITAL_ADMIN") {
                        valid = false;
                    }
                } catch {
                    valid = false;
                }
            }

            if (!valid) {
                navigate("/", { replace: true });
            }
        };

        window.addEventListener("popstate", checkAuth);

        const handlePageShow = (event) => {
            checkAuth();
        };
        window.addEventListener("pageshow", handlePageShow);

        // Immediate check on mount/effect run
        checkAuth();

        return () => {
            window.removeEventListener("popstate", checkAuth);
            window.removeEventListener("pageshow", handlePageShow);
        };
    }, [navigate]);

    if (!isValid) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
