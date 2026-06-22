import type { Cargo } from "@/types/api";

export const CARGO_LABEL: Record<Cargo, string> = {
  PRESIDENTE: "Presidente",
  VICE: "Vice-presidente",
  SECRETARIO: "Secretário",
  TESOUREIRO: "Tesoureiro",
};

export const CARGO_OPTIONS: { value: Cargo; label: string }[] = [
  { value: "PRESIDENTE", label: CARGO_LABEL.PRESIDENTE },
  { value: "VICE", label: CARGO_LABEL.VICE },
  { value: "SECRETARIO", label: CARGO_LABEL.SECRETARIO },
  { value: "TESOUREIRO", label: CARGO_LABEL.TESOUREIRO },
];
