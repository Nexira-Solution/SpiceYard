export const metadata = { title: 'Terms & Conditions' };

export default function TermsPage() {
  return (
    <div className="bg-[#F6EFE6] min-h-[70vh] py-12 sm:py-16">
      <div className="sy-container max-w-3xl bg-white rounded-[20px] border border-[#E8D8C8] p-7 sm:p-10 space-y-5 text-sm text-[#705B4F] leading-relaxed">
        <h1 className="text-3xl font-bold text-[#2B1B15]">Terms &amp; Conditions</h1>
        <p>Welcome to SpiceYard. By accessing or purchasing from our website, you agree to these terms governing orders, pricing and delivery.</p>
        <h2 className="text-lg font-bold text-[#2B1B15] pt-2">Pricing &amp; Availability</h2>
        <p>All product prices, discounts and pack availability are listed in INR and verified on our server at checkout. SpiceYard reserves the right to update stock and pricing without prior notice.</p>
        <h2 className="text-lg font-bold text-[#2B1B15] pt-2">Orders &amp; Payments</h2>
        <p>Orders are confirmed once online payment is verified via Razorpay or when Cash on Delivery is accepted for an eligible delivery address.</p>
      </div>
    </div>
  );
}
