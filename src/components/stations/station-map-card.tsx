import Image from "next/image";
import { MapPin, Phone, ExternalLink, Navigation } from "lucide-react";

interface StationMapCardProps {
  title: string;
  address: string;
  badge: string;
  served: boolean;
  phone: string;
  phoneHref: string;
  hours: string;
  photo: string;
  photoAlt: string;
  mapsUrl: string;
  lat: number;
  lng: number;
  directionsLabel?: string;
  mapTitle?: string;
}

export function StationMapCard(props: StationMapCardProps) {
  const embed = `https://www.google.com/maps?q=${props.lat},${props.lng}&t=k&z=18&output=embed`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="relative aspect-[16/9] w-full bg-eggshell">
        <Image src={props.photo} alt={props.photoAlt} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        <span className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wide ${props.served ? "bg-yellow text-ink" : "bg-green text-white"}`}>
          {props.badge}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="flex items-start gap-2 text-xl font-semibold">
          <MapPin className="mt-1 h-5 w-5 shrink-0 text-green-deep" aria-hidden="true" />
          <span>{props.title}</span>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-sm text-muted">{props.address}</p>
          <a
            href={props.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-green px-2.5 py-1 text-xs font-semibold text-green-deep hover:bg-green-soft"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            {props.directionsLabel || "Indicazioni"}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
        <a href={props.phoneHref} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-green-deep">
          <Phone className="h-4 w-4" aria-hidden="true" /> {props.phone}
        </a>
        <p className="mt-2 text-sm text-muted">{props.hours}</p>

        <div className="mt-5 overflow-hidden rounded-xl border border-line">
          <iframe
            title={props.mapTitle || `Mappa di ${props.title}`}
            src={embed}
            className="h-72 w-full border-0"
            loading="eager"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </div>
    </article>
  );
}
