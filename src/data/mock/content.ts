import type { Branch, Project, BlogPost, Testimonial, Certification, ResourceDoc } from '@/types';
import { placeholderImage } from '../placeholders';

export const branches: Branch[] = [
  {
    id: 'b1', city: 'Ahmedabad', district: 'Ahmedabad', name: 'JMC Head Office & Showroom',
    address: 'Plot 142, Naroda GIDC, Phase II, Naroda, Ahmedabad - 382330',
    pincode: '382330', phone: '+91 79 2658 1234', whatsapp: '919876543210',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 23.0765, lng: 72.6551, isHeadOffice: true,
  },
  {
    id: 'b2', city: 'Surat', district: 'Surat', name: 'JMC Surat Branch',
    address: 'Shop 15, Sahara Market, Ring Road, Surat - 395002',
    pincode: '395002', phone: '+91 261 245 6789', whatsapp: '919876543211',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 21.1702, lng: 72.8311,
  },
  {
    id: 'b3', city: 'Vadodara', district: 'Vadodara', name: 'JMC Vadodara Branch',
    address: 'Plot 8, GIDC Makarpura, Vadodara - 390010',
    pincode: '390010', phone: '+91 265 297 4567', whatsapp: '919876543212',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 22.2906, lng: 73.1737,
  },
  {
    id: 'b4', city: 'Rajkot', district: 'Rajkot', name: 'JMC Rajkot Branch',
    address: 'Survey 210, GIDC Metoda, Rajkot - 360021',
    pincode: '360021', phone: '+91 281 297 8901', whatsapp: '919876543213',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 22.2587, lng: 70.7943,
  },
  {
    id: 'b5', city: 'Gandhinagar', district: 'Gandhinagar', name: 'JMC Gandhinagar Branch',
    address: 'Sector 21, Near Infocity, Gandhinagar - 382021',
    pincode: '382021', phone: '+91 79 232 5678', whatsapp: '919876543214',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 23.1815, lng: 72.6308,
  },
  {
    id: 'b6', city: 'Bhavnagar', district: 'Bhavnagar', name: 'JMC Bhavnagar Branch',
    address: 'Plot 45, GIDC Bhavnagar, Bhavnagar - 364002',
    pincode: '364002', phone: '+91 278 245 1234', whatsapp: '919876543215',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 21.7645, lng: 72.1516,
  },
  {
    id: 'b7', city: 'Jamnagar', district: 'Jamnagar', name: 'JMC Jamnagar Branch',
    address: 'Plot 12, GIDC Digjam, Jamnagar - 361004',
    pincode: '361004', phone: '+91 288 256 7890', whatsapp: '919876543216',
    hours: 'Mon–Sat: 9:00 AM – 7:00 PM', lat: 22.4707, lng: 70.0577,
  },
];

export const projects: Project[] = [
  {
    id: 'pr1', title: 'Riviera Greens Residential Township', location: 'Ahmedabad, Gujarat',
    image: placeholderImage('plumbing-accessories', 'Project Riviera', 101), category: 'Residential', year: 2024,
    productsUsed: ['Supreme CPVC Pipes', 'Jaquar Faucets', 'Hindware EWCs', 'Sintex Water Tanks'],
    description: 'Complete plumbing and sanitary supply for 240-unit residential township. Pipes, fittings, fixtures and water tanks delivered and installed.',
  },
  {
    id: 'pr2', title: 'Metro Square Commercial Complex', location: 'Surat, Gujarat',
    image: placeholderImage('sanitary-ware', 'Project Metro', 102), category: 'Commercial', year: 2023,
    productsUsed: ['Astral PPR Pipes', 'Parryware Urinals', 'Jaquar Mixers', 'Jindal Valves'],
    description: 'Commercial washroom fit-out across 12 floors with over 300 sanitary fixtures and complete water supply system.',
  },
  {
    id: 'pr3', title: 'Green Valley Villa Project', location: 'Vadodara, Gujarat',
    image: placeholderImage('bathroom-fixtures', 'Project Green Valley', 103), category: 'Residential', year: 2024,
    productsUsed: ['Finolex UPVC Pipes', 'Jaquar Showers', 'Cera Basins', 'Astral Fittings'],
    description: 'Premium villa project with 48 units. Full bathroom and plumbing supply including designer sanitary ware.',
  },
  {
    id: 'pr4', title: 'Rajkot Industrial Park Phase II', location: 'Rajkot, Gujarat',
    image: placeholderImage('valves', 'Project Industrial', 104), category: 'Industrial', year: 2022,
    productsUsed: ['Jindal GI Pipes', 'Jindal Butterfly Valves', 'Prince HDPE Pipes', 'Gate Valves'],
    description: 'Industrial water distribution system for 60-acre park. Large-diameter pipes, valves and fittings supplied in bulk.',
  },
  {
    id: 'pr5', title: 'Gandhinagar Govt Hospital', location: 'Gandhinagar, Gujarat',
    image: placeholderImage('sanitary-ware', 'Project Hospital', 105), category: 'Institutional', year: 2023,
    productsUsed: ['Hindware Urinals', 'Astral CPVC Pipes', 'Jaquar Health Faucets', 'SS Accessories'],
    description: 'Hospital plumbing and sanitary supply with 200+ washroom units, meeting medical-grade hygiene standards.',
  },
  {
    id: 'pr6', title: 'Bhavnagar Coastal Resort', location: 'Bhavnagar, Gujarat',
    image: placeholderImage('bathroom-fixtures', 'Project Coastal', 106), category: 'Hospitality', year: 2024,
    productsUsed: ['Jaquar Rain Showers', 'Cera Basins', 'Astral PPR Pipes', 'Sintex Tanks'],
    description: 'Beachfront resort with 80 rooms. Complete bathroom fixtures and water supply system.',
  },
];

export const testimonials: Testimonial[] = [
  {
    id: 't1', name: 'Rakesh Patel', role: 'Civil Contractor', company: 'Patel Constructions',
    quote: 'JMC has been our go-to supplier for 8 years. Their bulk pricing and reliable delivery across Gujarat keeps our projects on schedule.',
    rating: 5, avatar: placeholderImage('bathroom-fixtures', 'Rakesh', 201),
  },
  {
    id: 't2', name: 'Smita Shah', role: 'Architect', company: 'Shah & Associates',
    quote: 'Great selection of premium sanitary ware and bathroom fixtures. The quote process is fast and their showroom in Ahmedabad is excellent.',
    rating: 5, avatar: placeholderImage('bathroom-fixtures', 'Smita', 202),
  },
  {
    id: 't3', name: 'Imran Khan', role: 'Builder', company: 'Khan Builders',
    quote: 'We source all our pipes and fittings from JMC. Genuine brands, ISI-certified products, and competitive wholesale rates.',
    rating: 4, avatar: placeholderImage('bathroom-fixtures', 'Imran', 203),
  },
  {
    id: 't4', name: 'Priya Mehta', role: 'Home Owner', company: 'Individual',
    quote: 'Renovated my bathroom with Jaquar fixtures from JMC. Great guidance from their team and fair pricing for retail customers too.',
    rating: 5, avatar: placeholderImage('bathroom-fixtures', 'Priya', 204),
  },
];

export const certifications: Certification[] = [
  { id: 'c1', name: 'ISI Certified', issuer: 'Bureau of Indian Standards', image: placeholderImage('plumbing-accessories', 'ISI', 301) },
  { id: 'c2', name: 'ISO 9001:2015', issuer: 'International Organization for Standardization', image: placeholderImage('plumbing-accessories', 'ISO', 302) },
  { id: 'c3', name: 'GST Registered', issuer: 'Government of India', image: placeholderImage('plumbing-accessories', 'GST', 303) },
  { id: 'c4', name: 'MSME Certified', issuer: 'Ministry of MSME', image: placeholderImage('plumbing-accessories', 'MSME', 304) },
];

export const blogPosts: BlogPost[] = [
  {
    id: 'bp1', slug: 'cpvc-vs-upvc-pipes-guide', title: 'CPVC vs UPVC Pipes: Which One Should You Choose?',
    excerpt: 'A practical guide to choosing between CPVC and UPVC pipes for your plumbing project, covering temperature, pressure, cost and application.',
    content: 'When planning a plumbing system, one of the first decisions is choosing between CPVC and UPVC pipes. Both are popular in Indian homes and commercial buildings, but they serve different purposes.\n\nCPVC (Chlorinated Polyvinyl Chloride) is designed for hot and cold water supply. It can withstand temperatures up to 93°C, making it ideal for geyser lines and hot water distribution. CPVC pipes use solvent cement joints, which are quick and reliable.\n\nUPVC (Unplasticized Polyvinyl Chloride) is used primarily for drainage, sewage and rainwater systems. It is not suitable for hot water but is excellent for cold water drainage due to its rigidity and chemical resistance.\n\nKey differences:\n- Temperature: CPVC handles up to 93°C; UPVC up to 60°C\n- Application: CPVC for water supply; UPVC for drainage\n- Joints: CPVC uses solvent cement; UPVC uses ring or solvent\n- Cost: CPVC is slightly more expensive\n\nAt JMC, we stock both from leading brands like Supreme, Finolex and Astral. Visit any of our branches for guidance on selecting the right pipe for your project.',
    author: 'JMC Technical Team', date: '2024-11-15', image: placeholderImage('pipes', 'CPVC vs UPVC', 401),
    tags: ['Pipes', 'CPVC', 'UPVC', 'Guide'],
  },
  {
    id: 'bp2', slug: 'bathroom-remodeling-tips-2024', title: '5 Bathroom Remodeling Tips for 2024',
    excerpt: 'From choosing the right fixtures to optimizing water usage, here are five tips to make your bathroom renovation a success.',
    content: 'Bathroom remodeling is one of the most impactful home improvements. Here are five tips to get it right in 2024.\n\n1. Choose water-efficient fixtures. Jaquar and Hindware offer aerator-based faucets that reduce water consumption by up to 40%.\n\n2. Plan your drainage early. Use UPVC SWR pipes for reliable, clog-free drainage.\n\n3. Invest in a quality EWC. One-piece EWCs are easier to clean and more hygienic.\n\n4. Don\'t skimp on concealed fittings. Angle valves and mixers inside walls should be brass and ISI-certified.\n\n5. Add a water tank with anti-bacterial layer. Sintex triple-layer tanks are a great choice.\n\nVisit JMC for all your bathroom renovation supplies.',
    author: 'JMC Design Team', date: '2024-10-28', image: placeholderImage('bathroom-fixtures', 'Bathroom Tips', 402),
    tags: ['Bathroom', 'Remodeling', 'Tips'],
  },
  {
    id: 'bp3', slug: 'understanding-pipe-pressure-ratings', title: 'Understanding Pipe Pressure Ratings (PN)',
    excerpt: 'What do PN 6, PN 10, PN 16 ratings mean? Learn how to select the right pressure-rated pipe for your application.',
    content: 'Pipe pressure ratings can be confusing. Here\'s a simple explanation.\n\nPN stands for "Pressure Nominal" and is measured in bar. 1 bar ≈ 14.5 psi.\n\n- PN 2.5: Low pressure, drainage\n- PN 4: SWR drainage pipes\n- PN 6: Irrigation, low-rise water supply\n- PN 10: Standard residential cold water\n- PN 12.5: CPVC hot/cold water\n- PN 16: High-rise and commercial\n\nChoosing the right rating ensures your plumbing system lasts. Ask our team at JMC for help selecting the correct pipe.',
    author: 'JMC Technical Team', date: '2024-10-10', image: placeholderImage('pipes', 'Pressure Ratings', 403),
    tags: ['Pipes', 'Technical', 'Guide'],
  },
  {
    id: 'bp4', slug: 'bulk-purchasing-guide-contractors', title: 'Bulk Purchasing Guide for Contractors & Builders',
    excerpt: 'How to save on bulk plumbing material purchases. MOQ, tier pricing, and project quotes explained.',
    content: 'For contractors and builders, buying in bulk can save 10–25% on material costs. Here\'s how to maximize savings at JMC.\n\n1. Request a project quote. Use our RFQ page to submit your bill of quantities (BOQ) for bulk pricing.\n\n2. Check MOQ and tier pricing. Most products have bulk pricing tiers — the more you buy, the less you pay per unit.\n\n3. Become an approved dealer. Verified dealers get additional discounts and credit terms.\n\n4. Plan delivery. Coordinate with our branches across Gujarat for just-in-time delivery to your site.\n\n5. Use the quote basket. Build your quote across multiple products and submit once for a consolidated response.',
    author: 'JMC Sales Team', date: '2024-09-20', image: placeholderImage('plumbing-accessories', 'Bulk Guide', 404),
    tags: ['Bulk', 'Contractors', 'Guide'],
  },
];

export const resourceDocs: ResourceDoc[] = [
  { id: 'r1', title: 'JMC Product Catalogue 2024', type: 'catalogue', category: 'All Products', format: 'PDF', size: '12.4 MB', url: '#' },
  { id: 'r2', title: 'CPVC Pipes Installation Guide', type: 'installation-guide', category: 'Pipes', format: 'PDF', size: '2.1 MB', url: '#' },
  { id: 'r3', title: 'PPR Pipe Technical Specifications', type: 'technical-spec', category: 'Pipes', format: 'PDF', size: '1.8 MB', url: '#' },
  { id: 'r4', title: 'Sanitary Ware Catalogue', type: 'catalogue', category: 'Sanitary Ware', format: 'PDF', size: '8.7 MB', url: '#' },
  { id: 'r5', title: 'Jaquar Faucets Price List 2024', type: 'price-list', category: 'Bathroom Fixtures', format: 'XLSX', size: '0.9 MB', url: '#' },
  { id: 'r6', title: 'Valve Selection Guide', type: 'technical-spec', category: 'Valves', format: 'PDF', size: '1.5 MB', url: '#' },
  { id: 'r7', title: 'Water Tank Installation Guide', type: 'installation-guide', category: 'Accessories', format: 'PDF', size: '1.2 MB', url: '#' },
  { id: 'r8', title: 'Full Price List 2024', type: 'price-list', category: 'All Products', format: 'XLSX', size: '2.3 MB', url: '#' },
];
