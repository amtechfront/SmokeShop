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
      className={`btn-secondary ${className}`}
      style={{ backgroundColor: "#25D366" }}
    >
      {label}
    </a>
  );
}
