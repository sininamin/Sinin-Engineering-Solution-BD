import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';

interface WhatsAppWidgetProps {
  numbers: string[];
  companyName: string;
}

function formatWhatsAppUrl(num: string, companyName: string): string {
  const digits = num.replace(/\D/g, '');
  const international = digits.startsWith('0') ? `88${digits}` : digits;
  const text = encodeURIComponent(`Hello ${companyName}, I would like to inquire about your engineering services.`);
  return `https://wa.me/${international}?text=${text}`;
}

export function WhatsAppWidget({ numbers, companyName }: WhatsAppWidgetProps) {
  const [open, setOpen] = useState(false);

  if (!numbers.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-64 rounded-lg border border-slate-200 bg-white p-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <span className="font-display text-sm font-bold text-[var(--brand-navy)]">
              WhatsApp Support
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close WhatsApp menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2.5 text-xs text-slate-600">
            Select a line to message our Dhaka office directly on WhatsApp.
          </p>
          <div className="mt-3 space-y-2">
            {numbers.map((num, idx) => (
              <a
                key={num}
                href={formatWhatsAppUrl(num, companyName)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-[#16a34a] hover:bg-[#16a34a]/5"
              >
                <span className="tabular-nums">{num}</span>
                <span className="text-xs text-slate-500">{idx === 0 ? 'Primary' : `Line ${idx + 1}`}</span>
              </a>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-12 items-center gap-2 rounded-full bg-[#16a34a] px-4 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#15803d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16a34a]"
        aria-label="Contact on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
      </button>
    </div>
  );
}
