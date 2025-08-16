import React from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Github, BarChart3, Users, LogOut, Settings } from "lucide-react";
import { useAuthStore } from "@/lib/store";
import { Link, useLocation } from "react-router-dom";
import { OrgPATLoginModal } from "@/components/Auth/OrgPATLoginModal";
import { authAPI } from "@/services/api";

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [orgModalOpen, setOrgModalOpen] = React.useState(false);
  const handleLogout = async () => {
    await authAPI.logout();
    logout();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-12 rounded-lg flex items-center justify-center">
              <img src="/logo-chronix.png" alt="ChronixAI Logo" />
            </div>
            <Link to={"/"}>
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                ChronixAI
              </span>
            </Link>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-6">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className={location.pathname === '/dashboard' ? 'bg-primary/10 text-primary' : ''}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          {user && (
            <>
              {user.org_id ? (
                <Link to={"/dashboard/org"}>
                  <Button variant="ghost" size="sm" className={location.pathname.startsWith('/dashboard/org') ? 'bg-primary/10 text-primary' : ''}>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Org Dashboard
                  </Button>
                </Link>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => setOrgModalOpen(true)}>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Org Dashboard
                </Button>
              )}
            </>
          )}
          <Button variant="ghost" size="sm" disabled>
            <Users className="h-4 w-4 mr-2" />
            Team(Coming Soon)
          </Button>
        </nav>

        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar_url} />
                <AvatarFallback>{user.name?.[0] || user.username}</AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button variant="default" size="sm">
                <Github className="h-4 w-4 mr-2" />
                Login
              </Button>
            </Link>
          )}
          {/* Org PAT Modal */}
          {orgModalOpen && (
            <OrgPATLoginModal open={orgModalOpen} onOpenChange={setOrgModalOpen} />
          )}
        </div>
      </div>
    </header>
  );
};