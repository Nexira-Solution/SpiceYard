export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F6EFE6] min-h-[70vh] py-12 sm:py-16">
      <div className="sy-container max-w-3xl bg-white rounded-[20px] border border-[#E8D8C8] p-7 sm:p-10 space-y-5 text-sm text-[#705B4F] leading-relaxed">
        <h1 className="text-3xl font-bold text-[#2B1B15]">Privacy Policy</h1>
        <p>SpiceYard values your privacy. We collect only the contact and delivery information required to process your orders, respond to bulk enquiries and deliver customer support.</p>
        <h2 className="text-lg font-bold text-[#2B1B15] pt-2">How We Use Your Data</h2>
        <p>Your name, phone number, email address and delivery address are used solely for order fulfilment, shipping updates and requested enquiries. Payment card and UPI details are processed securely through Razorpay and are never stored on our servers.</p>
        <h2 className="text-lg font-bold text-[#2B1B15] pt-2">Contact</h2>
        <p>For any privacy questions, please reach out through our Contact page.</p>
      </div>
    </div>
  );
}
