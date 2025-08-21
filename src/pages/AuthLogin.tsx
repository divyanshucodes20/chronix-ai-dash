import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AUTH_TOKEN_KEY } from "../../const";

const AuthLogin = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
      params.delete("token");
      const newUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : "");
      window.history.replaceState({}, "", newUrl);
      navigate("/dashboard", { replace: true });
    } else {
      // Optionally show an error or redirect to login
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
      <h2 className="text-xl font-semibold mb-2">Authenticating...</h2>
      <p className="text-muted-foreground">Please wait while we log you in.</p>
    </div>
  );
};

export default AuthLogin;
