import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "../store/hooks";
import { selectIsAuthenticated } from "../store/selectors";

interface RouteProps {
  onlyUnAuth?: boolean; //true — маршрут доступен только неавторизованным (login, register)
}

export function ProtectedRoute({ onlyUnAuth = false }: RouteProps) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (onlyUnAuth && isAuthenticated) {
    // Авторизованный пользователь на странице входа/регистрации → редирект на главную
    return <Navigate to="/" replace />;
  }

  if (!onlyUnAuth && !isAuthenticated) {
    // Неавторизованный пользователь → редирект на главную (чтобы logout вел на /)
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
