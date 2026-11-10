import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

function ProtectedRoute() {
  const [isLoggedIn, setIsLoggedIn] = useState(null);

  useEffect(() => {
    let active = true;

    async function checkLogin() {
      try {
        const response = await fetch("http://localhost:8080/api/auth/me", {
          credentials: "include",
        });

        if (active) {
          setIsLoggedIn(response.ok);
        }
      } catch (error) {
        console.error(error);

        if (active) {
          setIsLoggedIn(false);
        }
      }
    }

    checkLogin();

    return () => {
      active = false;
    };
  }, []);

  // ログイン状態を確認している間
  if (isLoggedIn === null) {
    return <p>ログイン状態を確認中...</p>;
  }

  // ログインしていなければログイン画面へ
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  // ログイン済みなら対象の画面を表示
  return <Outlet />;
}

export default ProtectedRoute;
