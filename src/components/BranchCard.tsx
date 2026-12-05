import { Phone, MapPin, Clock, MessageCircle, Navigation } from 'lucide-react';
import type { Branch } from '@/types';
import { whatsappLink } from '@/config/site';

export default function BranchCard({ branch }: { branch: Branch }) {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`;
  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="font-heading font-semibold text-charcoal">{branch.name}</h3>
          {branch.isHeadOffice && (
            <span className="badge bg-primary/10 text-primary mt-1">Head Office</span>
          )}
        </div>
      </div>
      <div className="space-y-2 text-sm text-charcoal/70 mb-4">
        <p className="flex items-start gap-2">
          <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
          {branch.address}
        </p>
        <p className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary shrink-0" />
          {branch.hours}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a href={`tel:${branch.phone}`} className="btn-outline py-2 px-3 text-xs">
          <Phone className="h-3.5 w-3.5" /> Call
        </a>
        <a
          href={whatsappLink(`Hello, I'd like to inquire about products at ${branch.name}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-whatsapp py-2 px-3 text-xs"
        >
          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
        </a>
        <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-primary py-2 px-3 text-xs">
          <Navigation className="h-3.5 w-3.5" /> Directions
        </a>
      </div>
    </div>
  );
}
