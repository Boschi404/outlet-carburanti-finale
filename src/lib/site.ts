export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.outletcarburanti.it";

export const COMPANY = {
  legalName: "Outlet Carburanti Srl",
  vat: "09707650967",
  rea: "MI-2108421",
  address: "Via Umbria 14, 20054 Segrate (MI)",
  emails: ["info@outletcarburanti.it", "fatture@outletcarburanti.it", "ordini@outletcarburanti.it"],
  social: {
    facebook: "https://www.facebook.com/outletcarburanti",
    instagram: "https://www.instagram.com/outletcarburanti/",
  },
} as const;

export const STATIONS = [
  {
    id: "umbria",
    name: "Via Umbria 14",
    fullAddress: "Via Umbria 14, 20054 Segrate (MI)",
    kind: "servito",
    phone: "+39 02 2160 371",
    phoneHref: "tel:+39022160371",
    hours: "Sempre servito · Lun–Ven 07:00–19:30 · Sab 08:00–13:30 · Dom chiuso",
    lat: 45.4856707,
    lng: 9.27544,
    // Foto invertite come richiesto dal cliente (prima era umbria-aerial.jpg).
    photo: "/images/cervi-tramonto.jpg",
    maps: "https://maps.app.goo.gl/hNCYrgopCqkeqivy9",
  },
  {
    id: "cervi",
    name: "Via Fratelli Cervi snc",
    fullAddress: "Via Fratelli Cervi snc, 20054 Segrate (MI)",
    kind: "self",
    phone: "+39 02 2160 3723",
    phoneHref: "tel:+390221603723",
    hours: "Self service 24/7, non presidiato · anche domenica",
    lat: 45.4900779,
    lng: 9.2615626,
    // Foto invertite come richiesto dal cliente (prima era cervi-tramonto.jpg).
    photo: "/images/umbria-aerial.jpg",
    maps: "https://maps.app.goo.gl/f9rJU2M4mDDoWvp96",
  },
] as const;

export const URGENT_PHONE = {
  label: "+39 335 6499 203",
  href: "tel:+393356499203",
} as const;
