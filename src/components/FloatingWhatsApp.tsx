import { whatsappLink, siteConfig } from '@/config/site';
import { MessageCircle } from 'lucide-react';

interface FloatingWhatsAppProps {
  message?: string;
}

export default function FloatingWhatsApp({ message }: FloatingWhatsAppProps) {
  const defaultMsg = `Hello ${siteConfig.companyName}, I'd like to inquire about your products.`;
  const link = whatsappLink(message || defaultMsg);
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/30 transition-transform hover:scale-110 active:scale-95"
      style={{ height: '3.25rem', width: '3.25rem' }}
    >
      <MessageCircle className="h-6 w-6" fill="white" />
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-20" />
    </a>
  );
}
