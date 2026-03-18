import { index, route } from "@react-router/dev/routes";

export const siteRoutes = [
  index("./features/site/home/page.tsx", {
    id: "site-home",
  }),
  route("pages/:slug", "./features/site/webpage/page.tsx", {
    id: "site-page",
  }),
];
