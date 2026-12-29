export const metadata = { title: 'Shipping Policy' };

export default function ShippingPolicyPage() {
  return (
    <div className="bg-[#F6EFE6] min-h-[70vh] py-12 sm:py-16">
      <div className="sy-container max-w-3xl bg-white rounded-[20px] border border-[#E8D8C8] p-7 sm:p-10 space-y-5 text-sm text-[#705B4F] leading-relaxed">
        <h1 className="text-3xl font-bold text-[#2B1B15]">Shipping Policy</h1>
        <p>We pack all SpiceYard orders fresh to order and typically dispatch within 24–48 business hours.</p>
        <h2 className="text-lg font-bold text-[#2B1B15] pt-2">Delivery Timelines</h2>
        <p>Standard delivery across India takes 3–7 business days depending on your state and pincode. Free shipping applies automatically on eligible orders above our configured threshold.</p>
        <h2 className="text-lg font-bold text-[#2B1B15] pt-2">Tracking</h2>
        <p>Once dispatched, tracking details can be checked securely via our Track Order page.</p>
      </div>
    </div>
  );
}
