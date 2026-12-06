import { ImageOff } from "lucide-react";
import { useEffect, useState } from "react";
import { resolveApiAssetPath } from "@/services/api/api-client";

export function ExpeditionImageCarousel({
  images,
  alt,
  className = "",
}: {
  images: readonly string[];
  alt: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<readonly string[]>([]);
  const available = images
    .filter(Boolean)
    .map((url) => url.startsWith("/media/") ? resolveApiAssetPath(url) : url)
    .filter((url) => !failed.includes(url));

  useEffect(() => {
    if (available.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % available.length), 30_000);
    return () => window.clearInterval(timer);
  }, [available.length]);

  const visible = available[index % available.length];
  return <div className={`overflow-hidden bg-earth-soft ${className}`}>
    {visible
      ? <img
        key={visible}
        src={visible}
        alt={alt}
        className="absolute inset-0 size-full animate-in fade-in duration-700 object-cover"
        onError={() => setFailed((current) => [...current, visible])}
      />
      : <div className="absolute inset-0 grid place-items-center text-earth-deep"><div className="text-center"><ImageOff className="mx-auto size-7" /><p className="mt-2 text-xs">Couverture indisponible</p></div></div>}
    {available.length > 1 ? <div className="absolute right-3 bottom-3 rounded-full bg-black/55 px-2 py-1 text-xs text-white">{(index % available.length) + 1}/{available.length}</div> : null}
  </div>;
}
