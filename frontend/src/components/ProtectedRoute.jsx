
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getCurrentUser } from "../services/authService";

function ProtectedRoute() {
  const location = useLocation();

  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,

    // Cache data for 5 minutes
    staleTime: 5 * 60 * 1000,

    // Recheck authentication when returning to the browser
    refetchOnWindowFocus: true,

    // Recheck when internet connection is restored
    refetchOnReconnect: true,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <p className="text-gray-300">
          Checking authentication...
        </p>
      </div>
    );
  }

  if (isError || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
