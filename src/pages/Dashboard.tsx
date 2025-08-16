import { useAuthStore } from "@/lib/store";
import { DeveloperDashboard } from "@/components/Dashboard/DeveloperDashboard";
import { OrganizationDashboard } from "@/components/Dashboard/OrganizationDashboard";
import { Navbar } from "@/components/Layout/Navbar";

const Dashboard = () => {
  const { user } = useAuthStore();

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-6">
        {user.auth_mode === "pat" || user.auth_mode === "oauth" ? (
          <DeveloperDashboard user={user} />
        ) : (
          <OrganizationDashboard user={user} />
        )}
      </main>
    </div>
  );
};

export default Dashboard;