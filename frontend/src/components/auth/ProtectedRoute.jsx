import React from "react";
import { useAuth } from "@clerk/react";
import { Navigate, Outlet } from "react-router-dom";
import LoadingState from "../common/LoadingState";

export default function ProtectedRoute() {
  const { isLoaded, isSignedIn } = useAuth();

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
