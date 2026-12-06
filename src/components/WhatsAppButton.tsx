"use client";

import { whatsappUrl } from "@/lib/whatsapp";

interface WhatsAppButtonProps {
  message: string;
  label?: string;
  className?: string;
}

export function WhatsAppButton({ message, label = "Comprar pelo WhatsApp", className = "" }: WhatsAppButtonProps) {
  const url = whatsappUrl(message);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 font-display text-sm font-bold text-ink border-2 border-ink shadow-[3px_3px_0_#17110b] transition-transform hover:-translate-y-0.5 hover:brightness-110 ${className}`}
      style={{ backgroundColor: "#25D366" }}
    >
      {label}
    </a>
  );
}
