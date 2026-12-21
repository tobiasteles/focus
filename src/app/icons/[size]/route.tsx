import { ImageResponse } from "next/og";

const SIZES = new Set(["192", "512", "maskable-512"]);

export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size } = await ctx.params;
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });

  const px = Number.parseInt(size.replace("maskable-", ""), 10);
  const maskable = size.startsWith("maskable");
  // Ícones "maskable" precisam de margem de segurança (~20%) para o recorte do Android.
  const art = Math.round(px * (maskable ? 0.5 : 0.68));
  const stroke = Math.round(art * 0.094);
  const dot = Math.round(art * 0.28);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#2c5f55",
        borderRadius: maskable ? 0 : Math.round(px * 0.22),
      }}
    >
      <div
        style={{
          width: art,
          height: art,
          borderRadius: "50%",
          border: `${stroke}px solid #f2f5f4`,
          display: "flex",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: dot,
            height: dot,
            borderRadius: "50%",
            background: "#f2f5f4",
            left: Math.round(art * 0.5 - stroke + art * 0.07),
            top: Math.round(art * 0.5 - stroke - art * 0.2),
          }}
        />
      </div>
    </div>,
    { width: px, height: px },
  );
}
