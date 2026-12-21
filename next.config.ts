import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Demo cliente in dev: nasconde il badge/indicatore dev (l'angolo in basso
  // a sinistra). Solo estetica in sviluppo, nessun effetto su produzione.
  devIndicators: false,
  async redirects() {
    // Redirect 301 dai vecchi URL del sito su Duda ai nuovi path localizzati.
    return [
      // Hub di ingresso: la radice porta alla scelta distributore/deposito.
      { source: "/", destination: "/it/hub", permanent: false },
      { source: "/home", destination: "/it", permanent: true },
      { source: "/chisiamo", destination: "/it/chi-siamo", permanent: true },
      { source: "/contatti", destination: "/it/contatti", permanent: true },
      {
        source: "/informazioni",
        destination: "/it/informazioni",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
