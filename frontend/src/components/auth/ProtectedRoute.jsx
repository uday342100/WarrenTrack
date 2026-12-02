import React, { useEffect } from "react";
import { useAuth } from "@clerk/react";
import { Navigate, Outlet } from "react-router-dom";
import LoadingState from "../common/LoadingState";
import { setAuthTokenGetter } from "../../api/client";

export default function ProtectedRoute() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  // Register synchronously when signed in so child effects immediately attach JWTs
  if (isLoaded && isSignedIn) {
    setAuthTokenGetter(getToken);
  }

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      setAuthTokenGetter(getToken);
    } else if (isLoaded && !isSignedIn) {
      setAuthTokenGetter(null);
    }
    return () => {
      setAuthTokenGetter(null);
    };
  }, [isLoaded, isSignedIn, getToken]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-black">
        <LoadingState message="Authenticating session..." />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
}
