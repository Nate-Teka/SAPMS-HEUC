// Make sure to add "use client" at the top
"use client";

import { useCurrentUser } from "@/lib/api/auth/auth.hooks";


const LoadingSpinner = () => (
  <div className="flex items-center ">
    <p>Loading your profile...</p>
  </div>
);

export default function HomePage() {
  
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !user) {
    return (
      <div className="flex items-center ">
        <p>Error loading your profile. Please try logging in again.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <h1 className="text-2xl font-bold mb-4 ml-10">Welcome, {user.firstName}!</h1>
    </div>
  );
}
