import { BookOpenCheck, MapPin, PackageOpen, Plus } from "lucide-react";
import heritiaLogo from "@/assets/logos/logo-Herita2.png";
import { Button } from "@/shared/components/ui/button";

export function TreasureEmptyState({ canCreate, onCreate }: { canCreate: boolean; onCreate: () => void }) {
  return (
    <section className="relative isolate min-h-80 overflow-hidden rounded-[1.75rem] border border-[#1c5a78] bg-[#0b3653] px-6 py-10 text-center text-white shadow-[0_24px_60px_-36px_rgba(7,39,61,0.75)] sm:px-10">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-70 [background-image:linear-gradient(rgba(255,255,255,.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.045)_1px,transparent_1px)] [background-size:34px_34px]" />
      <div className="pointer-events-none absolute -top-20 -right-16 -z-10 size-64 rounded-full bg-[#209064]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 -z-10 size-72 rounded-full bg-[#72a7c8]/15 blur-3xl" />

      <div className="mx-auto flex max-w-xl flex-col items-center">
        <div className="relative">
          <span className="grid size-20 place-items-center rounded-[1.4rem] border border-white/15 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.15)] backdrop-blur">
            <PackageOpen className="size-9 text-[#a8dfc7]" aria-hidden="true" />
          </span>
          <span className="absolute -right-3 -bottom-3 grid size-9 place-items-center rounded-xl border-4 border-[#0b3653] bg-white shadow-lg">
            <img src={heritiaLogo} alt="" className="size-7 object-contain" />
          </span>
        </div>
        <p className="mt-7 text-[11px] font-bold tracking-[0.2em] text-[#8fc9ae] uppercase">Mémoire à révéler</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight">Aucun trésor publié pour le moment</h3>
        <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">Mettez en lumière une connaissance courte, située dans le temps et l’espace, puis reliez-la à une source vérifiable.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs font-medium text-white/75">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5"><PackageOpen className="size-3.5 text-[#8fc9ae]" />Une image</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5"><MapPin className="size-3.5 text-[#8fc9ae]" />Un lieu et une date</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5"><BookOpenCheck className="size-3.5 text-[#8fc9ae]" />Une source</span>
        </div>
        {canCreate ? <Button type="button" onClick={onCreate} className="mt-7 bg-[#209064] text-white shadow-lg shadow-black/15 hover:bg-[#187a55]"><Plus />Créer le premier trésor</Button> : null}
      </div>
    </section>
  );
}
