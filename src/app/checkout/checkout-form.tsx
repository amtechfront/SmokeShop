"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { SectionTitle } from "@/components/SectionTitle";
import { describeItem } from "@/lib/cart-text";
import { formatBRL } from "@/lib/format";
import {
  EMPTY_CUSTOMER,
  UFS,
  formatCep,
  formatPhone,
  validateCustomer,
  type CustomerErrors,
  type CustomerInput,
} from "@/lib/customer";

const STORAGE_KEY = "smokeshop:entrega";

/** Campo com rótulo e mensagem de erro ligados (leitor de tela lê junto). */
function Campo({
  id, label, erro, className = "", children,
}: { id: string; label: string; erro?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-extrabold uppercase tracking-wider">{label}</label>
      {children}
      {erro && <p id={`${id}-erro`} role="alert" className="mt-1 text-sm font-bold text-ink">⚠ {erro}</p>}
    </div>
  );
}

export interface CheckoutFormProps {
  paymentMode: "mercadopago" | "whatsapp";
  whatsappNumber: string;
}

export function CheckoutForm({ paymentMode, whatsappNumber }: CheckoutFormProps) {
  const { items, ready, total, count } = useCart();
  const [cliente, setCliente] = useState<CustomerInput>(EMPTY_CUSTOMER);
  const [erros, setErros] = useState<CustomerErrors>({});
  const formRef = useRef<HTMLElement>(null);
  const cep = cliente.cep;
  const [frete, setFrete] = useState<{ valor: number; prazoDias: number; gratis: boolean; regiao: string } | null>(null);
  const [freteErro, setFreteErro] = useState<string | null>(null);
  const [cupom, setCupom] = useState("");
  const [cupomValido, setCupomValido] = useState<{ codigo: string; desconto: number } | null>(null);
  const [cupomErro, setCupomErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guarda o que já foi digitado só nesta aba (se o pagamento falhar, não precisa digitar tudo de novo).
  useEffect(() => {
    try {
      const salvo = sessionStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (salvo) setCliente({ ...EMPTY_CUSTOMER, ...JSON.parse(salvo) });
    } catch {
      /* sem armazenamento: segue sem guardar */
    }
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cliente));
    } catch {
      /* ignora */
    }
  }, [cliente]);

  const setCampo = (campo: keyof CustomerInput, valor: string) => {
    setCliente((c) => ({ ...c, [campo]: valor }));
    setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));
    setError((m) => (m === "Confira os dados de entrega antes de pagar." ? null : m));
  };

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-extrabold">Sua sacola está vazia</h1>
        <p className="mt-3 text-xl text-muted">Adicione um produto antes de finalizar a compra.</p>
        <Link href="/produtos" className="btn-primary mt-8">
          Ver os produtos
        </Link>
      </div>
    );
  }

  // total e frete.valor estão em reais; o desconto do cupom chega em centavos.
  const descontoReais = (cupomValido?.desconto ?? 0) / 100;
  const totalComFrete = Math.max(0, total + (frete?.valor ?? 0) - descontoReais);

  const aplicarCupom = async () => {
    const codigo = cupom.trim().toUpperCase();
    if (!codigo) {
      setCupomValido(null);
      setCupomErro(null);
      return;
    }
    try {
      const res = await fetch("/api/cupom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })), coupon: codigo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCupomErro(data.error || "Cupom inválido");
        setCupomValido(null);
        return;
      }
      if (data.couponApplied) {
        setCupomValido({ codigo, desconto: data.discountCents ?? 0 });
        setCupomErro(null);
      } else {
        setCupomErro("Cupom não aplicável a este valor");
        setCupomValido(null);
      }
    } catch {
      setCupomErro("Não foi possível validar o cupom");
      setCupomValido(null);
    }
  };

  const handleCheckout = async () => {
    setError(null);
    const problemas = validateCustomer({ ...cliente, nome: cliente.nome.trim(), email: cliente.email.trim() });
    setErros(problemas);
    const primeiro = Object.keys(problemas)[0];
    if (primeiro) {
      setError("Confira os dados de entrega antes de pagar.");
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById(`campo-${primeiro}`)?.focus({ preventScroll: true });
      return;
    }
    setLoading(true);
    try {
      if (paymentMode === "whatsapp") {
        const res = await fetch("/api/checkout-whatsapp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
            customer: cliente,
            coupon: cupom.trim().toUpperCase() || undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (data.fields) setErros(data.fields);
        if (!res.ok) throw new Error(data.error || "Erro ao criar pedido");
        if (!data.whatsappNumber) {
          throw new Error("Esta loja ainda não está recebendo pedidos.");
        }
        if (!data.waUrl) {
          throw new Error("Não foi possível gerar a conversa do WhatsApp.");
        }
        window.location.href = data.waUrl;
      } else {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
            customer: cliente,
            coupon: cupom.trim().toUpperCase() || undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (data.fields) setErros(data.fields);
        if (!res.ok) throw new Error(data.error || "Erro ao criar pagamento");
        if (!data.init_point) throw new Error("Resposta inválida do Mercado Pago");
        window.location.href = data.init_point;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível iniciar o pagamento. Tente novamente.");
      setLoading(false);
    }
  };

  const calcularFreteCep = async () => {
    const cepLimpo = cep.replace(/\D/g, "");
    if (cepLimpo.length !== 8) {
      setFrete(null);
      setFreteErro(null);
      return;
    }
    try {
      const res = await fetch(`/api/frete?cep=${cepLimpo}&subtotal=${Math.round(total * 100)}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFreteErro(data.error || "Erro ao calcular frete");
        setFrete(null);
        return;
      }
      const data = await res.json();
      setFrete({
        valor: data.valor,
        prazoDias: data.prazoDias,
        gratis: data.gratis,
        regiao: data.regiao,
      });
      setFreteErro(null);
    } catch {
      setFreteErro("Não foi possível calcular o frete.");
      setFrete(null);
    }
  };

  const etapas = ["Sacola", "Pagamento", "Confirmação"];

  const mostraAvisoSemWhatsApp = paymentMode === "whatsapp" && !whatsappNumber;

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6 md:py-16">
      <ol aria-label="Etapas da compra" className="mb-8 flex flex-wrap gap-2 text-sm font-extrabold">
        {etapas.map((e, i) => (
          <li
            key={e}
            aria-current={i === 1 ? "step" : undefined}
            className={`flex items-center gap-2 rounded-full border-[3px] border-ink px-3 py-1 ${i === 1 ? "bg-sun shadow-[3px_3px_0_var(--ink)]" : "bg-bg-soft text-muted"}`}
          >
            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-ink text-xs text-paper">{i + 1}</span>
            {e}
          </li>
        ))}
      </ol>

      <SectionTitle as="h1" kicker="Quase lá" title="Revise e pague" subtitle={paymentMode === "whatsapp" ? "Revise os itens. Você vai enviar o pedido pelo WhatsApp." : "Confira os itens. Você paga no ambiente seguro do Mercado Pago."} />

      {mostraAvisoSemWhatsApp && (
        <div role="alert" className="alert mt-6 alert-erro">
          Esta loja ainda não está recebendo pedidos. O número de WhatsApp não está configurado.
        </div>
      )}

      <section ref={formRef} aria-labelledby="entrega" className="card mt-8 p-5 sm:p-6">
        <h2 id="entrega" className="font-display text-xl">Seus dados e entrega</h2>
        <p className="mt-1 text-sm text-muted">
          Usamos esses dados só para entregar o seu pedido e falar com você sobre ele.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-6">
          <Campo id="campo-nome" label="Nome completo" erro={erros.nome} className="sm:col-span-6">
            <input id="campo-nome" className="input" autoComplete="name" maxLength={80} value={cliente.nome}
              aria-invalid={!!erros.nome} aria-describedby={erros.nome ? "campo-nome-erro" : undefined}
              onChange={(e) => setCampo("nome", e.target.value)} />
          </Campo>

          <Campo id="campo-whatsapp" label="WhatsApp" erro={erros.whatsapp} className="sm:col-span-3">
            <input id="campo-whatsapp" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="(49) 99999-9999"
              value={cliente.whatsapp} aria-invalid={!!erros.whatsapp} aria-describedby={erros.whatsapp ? "campo-whatsapp-erro" : undefined}
              onChange={(e) => setCampo("whatsapp", formatPhone(e.target.value))} />
          </Campo>

          <Campo id="campo-email" label="E-mail" erro={erros.email} className="sm:col-span-3">
            <input id="campo-email" className="input" type="email" inputMode="email" autoComplete="email" maxLength={120}
              value={cliente.email} aria-invalid={!!erros.email} aria-describedby={erros.email ? "campo-email-erro" : undefined}
              onChange={(e) => setCampo("email", e.target.value)} />
          </Campo>

          <Campo id="campo-cep" label="CEP" erro={erros.cep} className="sm:col-span-2">
            <input id="campo-cep" className="input" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" maxLength={9}
              value={cliente.cep} aria-invalid={!!erros.cep} aria-describedby={erros.cep ? "campo-cep-erro" : undefined}
              onChange={(e) => setCampo("cep", formatCep(e.target.value))} onBlur={calcularFreteCep} />
          </Campo>

          <Campo id="campo-rua" label="Rua" erro={erros.rua} className="sm:col-span-4">
            <input id="campo-rua" className="input" autoComplete="address-line1" maxLength={120} value={cliente.rua}
              aria-invalid={!!erros.rua} aria-describedby={erros.rua ? "campo-rua-erro" : undefined}
              onChange={(e) => setCampo("rua", e.target.value)} />
          </Campo>

          <Campo id="campo-numero" label="Número" erro={erros.numero} className="sm:col-span-2">
            <input id="campo-numero" className="input" maxLength={10} placeholder="ou s/n" value={cliente.numero}
              aria-invalid={!!erros.numero} aria-describedby={erros.numero ? "campo-numero-erro" : undefined}
              onChange={(e) => setCampo("numero", e.target.value)} />
          </Campo>

          <Campo id="campo-complemento" label="Complemento (opcional)" className="sm:col-span-4">
            <input id="campo-complemento" className="input" autoComplete="address-line2" maxLength={60} placeholder="Apto, bloco, referência"
              value={cliente.complemento} onChange={(e) => setCampo("complemento", e.target.value)} />
          </Campo>

          <Campo id="campo-bairro" label="Bairro" erro={erros.bairro} className="sm:col-span-3">
            <input id="campo-bairro" className="input" maxLength={60} value={cliente.bairro}
              aria-invalid={!!erros.bairro} aria-describedby={erros.bairro ? "campo-bairro-erro" : undefined}
              onChange={(e) => setCampo("bairro", e.target.value)} />
          </Campo>

          <Campo id="campo-cidade" label="Cidade" erro={erros.cidade} className="sm:col-span-2">
            <input id="campo-cidade" className="input" autoComplete="address-level2" maxLength={60} value={cliente.cidade}
              aria-invalid={!!erros.cidade} aria-describedby={erros.cidade ? "campo-cidade-erro" : undefined}
              onChange={(e) => setCampo("cidade", e.target.value)} />
          </Campo>

          <Campo id="campo-uf" label="Estado" erro={erros.uf} className="sm:col-span-1">
            <select id="campo-uf" className="input" autoComplete="address-level1" value={cliente.uf}
              aria-invalid={!!erros.uf} aria-describedby={erros.uf ? "campo-uf-erro" : undefined}
              onChange={(e) => setCampo("uf", e.target.value)}>
              <option value="">UF</option>
              {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          </Campo>
        </div>
      </section>

      <section aria-labelledby="itens" className="ticket mt-8">
        <div className="ticket-head flex items-center justify-between gap-3 px-5 py-3">
          <h2 id="itens" className="font-display text-xl">Seu pedido</h2>
          <span className="badge">{count} {count === 1 ? "item" : "itens"}</span>
        </div>

        <ul className="divide-y-2 divide-dashed divide-ink/40 px-5">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-4 py-4">
              <div>
                <p className="font-bold text-ink">{item.quantity}x {item.name}</p>
                <p className="text-sm text-muted">{describeItem(item)}</p>
              </div>
              <span className="font-extrabold text-ink">{formatBRL(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-4 border-t-[3px] border-dashed border-ink px-5 py-5">
          {/* Cupom */}
          <div>
            <label htmlFor="cupom" className="mb-1 block text-sm font-extrabold uppercase tracking-wider">Cupom de desconto</label>
            <div className="flex gap-2">
              <input
                id="cupom"
                type="text"
                maxLength={20}
                placeholder="Digite o cupom"
                value={cupom}
                onChange={(e) => setCupom(e.target.value)}
                className="input flex-1"
              />
              <button type="button" className="btn-secondary !min-h-11 !px-5 !py-2" onClick={aplicarCupom} disabled={loading}>
                Aplicar
              </button>
            </div>
            {cupomErro && <p role="alert" className="mt-1 text-sm font-bold text-ink">⚠ {cupomErro}</p>}
            {cupomValido && (
              <p className="mt-1 text-sm font-extrabold text-leaf">
                ✓ Cupom {cupomValido.codigo}: -{formatBRL(cupomValido.desconto / 100)}
              </p>
            )}
          </div>

          {/* Frete: o CEP vem do formulário de entrega */}
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wider">Frete</p>
            {freteErro && <p role="alert" className="mt-1 text-sm font-bold text-ink">⚠ {freteErro}</p>}
            {frete ? (
              <p className="mt-1 text-sm font-medium text-muted">{frete.regiao} · prazo de {frete.prazoDias} dias úteis</p>
            ) : (
              <p className="mt-1 text-sm font-medium text-muted">Informe o CEP em &ldquo;Seus dados e entrega&rdquo; para calcular.</p>
            )}
          </div>
        </div>

        <dl className="space-y-2 border-t-[3px] border-dashed border-ink px-5 py-5 text-base">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Subtotal</dt>
            <dd className="font-bold">{formatBRL(total)}</dd>
          </div>
          {cupomValido && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Desconto do cupom</dt>
              <dd className="font-bold text-leaf">-{formatBRL(descontoReais)}</dd>
            </div>
          )}
          {frete && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Frete</dt>
              <dd className={frete.gratis ? "font-extrabold text-leaf" : "font-bold"}>
                {frete.gratis ? "Grátis" : formatBRL(frete.valor)}
              </dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3">
            <dt className="font-display text-xl">Total</dt>
            <dd className="price-tag text-3xl">{formatBRL(totalComFrete)}</dd>
          </div>
        </dl>
        <div className="barcode" aria-hidden="true" />
      </section>

      {error && (
        <p role="alert" className="alert mt-6">
          {error}{" "}
          <Link href="/carrinho" className="font-bold underline underline-offset-4">
            Voltar para a sacola
          </Link>
        </p>
      )}

      <button type="button" className={`btn-primary mt-8 w-full ${mostraAvisoSemWhatsApp ? "opacity-50 pointer-events-none" : ""}`} disabled={loading || mostraAvisoSemWhatsApp} aria-busy={loading} onClick={handleCheckout}>
        {loading ? "Abrindo..." : paymentMode === "whatsapp" ? `Enviar pedido pelo WhatsApp (${formatBRL(totalComFrete)})` : `Pagar ${formatBRL(totalComFrete)} com Pix ou cartão`}
      </button>
      <p className="mt-4 text-center text-sm text-muted">
        Não guardamos dados do seu cartão.{" "}
        <Link href="/carrinho" className="font-bold underline underline-offset-4 hover:text-leaf">Voltar para a sacola</Link>
      </p>
    </div>
  );
}

export default CheckoutForm;
