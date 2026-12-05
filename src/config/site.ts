export interface SiteConfig {
  companyName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  languages: { code: string; label: string; nativeLabel: string }[];
  enableCheckout: boolean;
  showPublicPrices: boolean;
  gstRate: number;
  currency: string;
  social: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
}

export const siteConfig: SiteConfig = {
  companyName: 'JMC',
  tagline: 'Pipes, Fittings, Valves & Sanitary Ware — Wholesale & Retail across Gujarat',
  phone: '+91 79 2658 1234',
  whatsapp: '919876543210',
  email: 'sales@jmcgujarat.com',
  address: 'Plot 142, Naroda GIDC, Ahmedabad - 382330, Gujarat, India',
  languages: [
    { code: 'en', label: 'English', nativeLabel: 'English' },
    { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  ],
  enableCheckout: false,
  showPublicPrices: true,
  gstRate: 18,
  currency: '₹',
  social: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
  },
};

export const whatsappLink = (message: string) =>
  `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;
