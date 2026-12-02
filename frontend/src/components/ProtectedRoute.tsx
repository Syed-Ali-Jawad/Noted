import { Outlet, Navigate } from "react-router-dom";
import PageLayout from "./PageLayout";
import ScrollToTop from "./ScrollToTop";
import { PAGE_ROUTES } from "@/shared/constants/constants";

const ProtectedRoute = () => {
  const token = localStorage.getItem("token");

  if (token) {
    return (
      <PageLayout>
        <ScrollToTop />
        <Outlet />
      </PageLayout>
    );
  } else {
    return <Navigate to={PAGE_ROUTES.login} replace />;
  }
};

export default ProtectedRoute;
