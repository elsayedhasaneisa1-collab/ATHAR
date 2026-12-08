import { Logo } from "@/components/logo";

interface Props { title: string; description: string; url: string; accent?: string; label?: string }

/** Honest in-admin preview mimicking the Open Graph card — no fake images. */
export function MetadataCard({ title, description, url, accent = "#d6a84f", label }: Props) {
  return (
    <div className="mt-4 overflow-hidden rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf6ea]">
      <div className="h-40 bg-gradient-to-b from-[#f2d6a0] to-[#d6a84f] relative">
        <div className="absolute right-4 top-3"><Logo size="sm" /></div>
        <div className="absolute bottom-0 inset-x-0 h-1/2 flex items-end justify-center pb-1">
          <div className="h-24 w-24 rounded-full bg-[#fde7b8] border-2 border-[#765238] opacity-80" />
        </div>
      </div>
      <div className="p-4">
        {label && <p className="text-[10px] font-sub font-bold tracking-widest text-[#b96f49]">{label}</p>}
        <p className="mt-1 font-display font-extrabold text-lg text-[#3a2c1c] leading-snug line-clamp-2">{title}</p>
        <p className="mt-1 line-clamp-2 text-xs leading-6 text-[#6b4b2e]">{description}</p>
        <p className="mt-2 text-[10px] tracking-wider text-[#a68a68]" dir="ltr" style={{ textAlign: "center" }}>{url}</p>
      </div>
    </div>
  );
}
