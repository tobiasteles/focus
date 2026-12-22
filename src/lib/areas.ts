export const AREA_COLORS = ["musgo", "ambar", "lago", "rosa", "violeta", "pedra"] as const;
export type AreaColor = (typeof AREA_COLORS)[number];

// Classes completas (o Tailwind só gera o que aparece escrito no código).
export const AREA_DOT: Record<AreaColor, string> = {
  musgo: "bg-area-musgo",
  ambar: "bg-area-ambar",
  lago: "bg-area-lago",
  rosa: "bg-area-rosa",
  violeta: "bg-area-violeta",
  pedra: "bg-area-pedra",
};

export const dotClass = (color: string) => AREA_DOT[color as AreaColor] ?? AREA_DOT.pedra;
