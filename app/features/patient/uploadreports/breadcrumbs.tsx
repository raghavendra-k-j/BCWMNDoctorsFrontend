import { Link, useLocation, useParams } from "react-router-dom";

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const params = useParams();

  const id = params.id;

  // Define breadcrumb structure for known routes
  const crumbs = [
    {
      path: "/appointments",
      label: "Appointments",
      match: location.pathname.startsWith("/appointments") || 
             location.pathname.startsWith("/upload-report"),
    },
    {
      path: `/upload-report/${id}`,
      label: "Upload Report",
      match: location.pathname.startsWith("/upload-report"),
    },
  ].filter(c => c.match);

  return (
    <nav className="text-sm text-gray-600 mb-4 flex gap-2 items-center">
      {crumbs.map((crumb, index) => (
        <span key={crumb.path} className="flex items-center gap-2">
          <Link className="hover:underline" to={crumb.path}>
            {crumb.label}
          </Link>
          {index < crumbs.length - 1 && <span>/</span>}
        </span>
      ))}
    </nav>
  );
};
