export type FreteRegiao = "sudeste" | "sul" | "centro-oeste" | "nordeste" | "norte";

interface FaixaFrete {
  cepInicial: string;
  cepFinal: string;
  regiao: FreteRegiao;
  valor: number;
  prazoDias: number;
}

const FAIXAS: FaixaFrete[] = [
  { cepInicial: "00000000", cepFinal: "19999999", regiao: "sudeste", valor: 1590, prazoDias: 4 }, // SP interior/capital
  { cepInicial: "20000000", cepFinal: "28999999", regiao: "sudeste", valor: 1790, prazoDias: 5 }, // RJ
  { cepInicial: "29000000", cepFinal: "29999999", regiao: "sudeste", valor: 1890, prazoDias: 5 }, // ES
  { cepInicial: "30000000", cepFinal: "39999999", regiao: "sudeste", valor: 1690, prazoDias: 5 }, // MG
  { cepInicial: "40000000", cepFinal: "49999999", regiao: "nordeste", valor: 2490, prazoDias: 7 }, // BA/SE/AL/PE/PB/RN/CE/PI/MA (parte)
  { cepInicial: "50000000", cepFinal: "59999999", regiao: "nordeste", valor: 2490, prazoDias: 7 }, // Nordeste (PE, AL, CE, RN, PB, PI, MA)
  { cepInicial: "60000000", cepFinal: "69999999", regiao: "norte", valor: 2990, prazoDias: 9 }, // PA/AP/AM/AC/RO/RR/TO
  { cepInicial: "70000000", cepFinal: "79999999", regiao: "centro-oeste", valor: 2190, prazoDias: 6 }, // DF/GO/MS/MT
  { cepInicial: "80000000", cepFinal: "89999999", regiao: "sul", valor: 1890, prazoDias: 5 }, // PR/SC/RS (parte)
  { cepInicial: "90000000", cepFinal: "99999999", regiao: "sul", valor: 1890, prazoDias: 5 }, // RS
];

export const FRETE_GRATIS_ACIMA_DE = 29900; // R$ 299,00

export function cepNumerico(cep: string): string {
  return cep.replace(/\D/g, "");
}

export function calcularFrete(cep: string, subtotalCents: number): {
  regiao: FreteRegiao;
  valorCents: number;
  prazoDias: number;
  gratis: boolean;
} | { erro: string } {
  const numerico = cepNumerico(cep);
  if (numerico.length !== 8) {
    return { erro: "CEP inválido. Informe 8 dígitos." };
  }

  const faixa = FAIXAS.find((f) => {
    const ini = Number(f.cepInicial);
    const fim = Number(f.cepFinal);
    const valor = Number(numerico);
    return valor >= ini && valor <= fim;
  });

  if (!faixa) {
    return { erro: "Não entregamos neste CEP." };
  }

  const gratis = subtotalCents >= FRETE_GRATIS_ACIMA_DE;

  return {
    regiao: faixa.regiao,
    valorCents: gratis ? 0 : faixa.valor,
    prazoDias: faixa.prazoDias,
    gratis,
  };
}
