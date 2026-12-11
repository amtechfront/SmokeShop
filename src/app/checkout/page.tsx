import { getStoreConfig } from "@/lib/store-config";
import { getPaymentMode } from "@/lib/payment-mode";
import CheckoutForm from "./checkout-form";

export default async function CheckoutPage() {
  const config = await getStoreConfig();
  const paymentMode = getPaymentMode();
  return (
    <CheckoutForm paymentMode={paymentMode} whatsappNumber={config.whatsappNumber} />
  );
}
