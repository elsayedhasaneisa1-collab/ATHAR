import qrcode from "qrcode";

export async function QRSection({ url, label }: { url: string; label: string }) {
  let dataUrl = "";
  try {
    dataUrl = await qrcode.toDataURL(url, { width: 180, margin: 2, color: { dark: "#29251F", light: "#fdf6ea" } });
  } catch {
    dataUrl = "";
  }
  return (
    <div className="story-card p-6">
      <h3 className="font-sub font-bold text-[#765238]">رمز الصفحة</h3>
      <p className="mt-1 text-xs text-[#8a6a4a]">امسح الرمز لزيارة الصفحة</p>
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={dataUrl} alt={`QR لصفحة ${label}`} className="mt-3 w-40 h-40 mx-auto rounded-xl border border-[#d9c3a0]" />
      ) : (
        <p className="mt-4 text-xs text-[#b4553d]">تعذّر توليد الرمز</p>
      )}
      <p className="mt-2 text-center text-[11px] break-all text-[#8a6a4a]">{url}</p>
    </div>
  );
}
