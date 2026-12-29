'use client';

import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ phone = '' }) {
  const clean = String(phone).replace(/\D/g, '');
  if (!clean) return null;

  return (
    <a
      href={`https://wa.me/${clean}?text=${encodeURIComponent('Hi SpiceYard, I would like to enquire about your spices.')}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with SpiceYard on WhatsApp"
      className="fixed bottom-5 right-5 z-40 w-13 h-13 p-3.5 rounded-full bg-[#477A45] hover:bg-[#3A6638] text-white shadow-[0_10px_28px_-6px_rgba(71,122,69,0.55)] transition-transform hover:scale-105 active:scale-95 flex items-center justify-center"
    >
      <MessageCircle size={24} strokeWidth={2} />
    </a>
  );
}
