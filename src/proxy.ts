import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Locale routing per tutto TRANNE api, admin, asset interni e file statici.
  matcher: ["/", "/(it|en|sl)/:path*", "/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
