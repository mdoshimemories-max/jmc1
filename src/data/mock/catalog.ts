import type { Brand, Category } from '@/types';

export const categories: Category[] = [
  {
    slug: 'pipes',
    name: 'Pipes',
    nameGuj: 'પાઇપ',
    icon: 'Cylinder',
    description: 'PVC, CPVC, UPVC, HDPE, PPR & GI pipes for water supply, drainage and irrigation.',
    subcategories: [
      { slug: 'pvc-pipes', name: 'PVC Pipes', nameGuj: 'PVC પાઇપ' },
      { slug: 'cpvc-pipes', name: 'CPVC Pipes', nameGuj: 'CPVC પાઇપ' },
      { slug: 'upvc-pipes', name: 'UPVC Pipes', nameGuj: 'UPVC પાઇપ' },
      { slug: 'hdpe-pipes', name: 'HDPE Pipes', nameGuj: 'HDPE પાઇપ' },
      { slug: 'ppr-pipes', name: 'PPR Pipes', nameGuj: 'PPR પાઇપ' },
      { slug: 'gi-pipes', name: 'GI Pipes', nameGuj: 'GI પાઇપ' },
    ],
  },
  {
    slug: 'fittings',
    name: 'Fittings',
    nameGuj: 'ફિટિંગ્સ',
    icon: 'GitMerge',
    description: 'Elbows, tees, reducers, sockets, unions, bends and couplings in all materials.',
    subcategories: [
      { slug: 'elbows', name: 'Elbows', nameGuj: 'કોણ' },
      { slug: 'tees', name: 'Tees', nameGuj: 'ટી' },
      { slug: 'reducers', name: 'Reducers', nameGuj: 'રિડ્યુસર' },
      { slug: 'sockets', name: 'Sockets & Couplings', nameGuj: 'સોકેટ' },
      { slug: 'unions', name: 'Unions', nameGuj: 'યુનિયન' },
      { slug: 'bends', name: 'Bends', nameGuj: 'વળાંક' },
    ],
  },
  {
    slug: 'valves',
    name: 'Valves',
    nameGuj: 'વાલ્વ',
    icon: 'CircleDot',
    description: 'Ball, gate, check, butterfly and pressure-reducing valves.',
    subcategories: [
      { slug: 'ball-valves', name: 'Ball Valves', nameGuj: 'બોલ વાલ્વ' },
      { slug: 'gate-valves', name: 'Gate Valves', nameGuj: 'ગેટ વાલ્વ' },
      { slug: 'check-valves', name: 'Check Valves', nameGuj: 'ચેક વાલ્વ' },
      { slug: 'butterfly-valves', name: 'Butterfly Valves', nameGuj: 'બટરફ્લાય વાલ્વ' },
      { slug: 'pressure-valves', name: 'Pressure Reducing Valves', nameGuj: 'પ્રેશર વાલ્વ' },
    ],
  },
  {
    slug: 'sanitary-ware',
    name: 'Sanitary Ware',
    nameGuj: 'સેનિટરી વેર',
    icon: 'Bath',
    description: 'Wash basins, toilets, EWCs, urinals and bathroom ceramics.',
    subcategories: [
      { slug: 'wash-basins', name: 'Wash Basins', nameGuj: 'વોશ બેસિન' },
      { slug: 'toilets-ewc', name: 'Toilets / EWC', nameGuj: 'ટોઇલેટ' },
      { slug: 'urinals', name: 'Urinals', nameGuj: 'યુરિનલ' },
      { slug: 'seat-covers', name: 'Seat Covers', nameGuj: 'સીટ કવર' },
    ],
  },
  {
    slug: 'bathroom-fixtures',
    name: 'Bathroom Fixtures',
    nameGuj: 'બાથરૂમ ફિક્સર્સ',
    icon: 'ShowerHead',
    description: 'Faucets, taps, showers, mixers and bathroom accessories.',
    subcategories: [
      { slug: 'faucets', name: 'Faucets & Taps', nameGuj: 'ફોસેટ' },
      { slug: 'showers', name: 'Showers', nameGuj: 'શાવર' },
      { slug: 'mixers', name: 'Mixers', nameGuj: 'મિક્સર' },
      { slug: 'accessories', name: 'Bathroom Accessories', nameGuj: 'બાથરૂમ એક્સેસરીઝ' },
    ],
  },
  {
    slug: 'plumbing-accessories',
    name: 'Plumbing Accessories',
    nameGuj: 'પ્લમ્બિંગ એક્સેસરીઝ',
    icon: 'Wrench',
    description: 'Water tanks, adhesives, sealants, tapes and installation tools.',
    subcategories: [
      { slug: 'water-tanks', name: 'Water Tanks', nameGuj: 'વોટર ટેંક' },
      { slug: 'adhesives', name: 'Adhesives & Sealants', nameGuj: 'એડહેસિવ' },
      { slug: 'tools', name: 'Tools & Tape', nameGuj: 'ટૂલ્સ' },
    ],
  },
];

export const brands: Brand[] = [
  { slug: 'supreme', name: 'Supreme' },
  { slug: 'finolex', name: 'Finolex' },
  { slug: 'astral', name: 'Astral' },
  { slug: 'prince', name: 'Prince' },
  { slug: 'jindal', name: 'Jindal' },
  { slug: 'jaquar', name: 'Jaquar' },
  { slug: 'hindware', name: 'Hindware' },
  { slug: 'cilantro', name: 'Cera' },
  { slug: 'parryware', name: 'Parryware' },
  { slug: 'sirocco', name: 'Sintex' },
];

export const materials = [
  'PVC', 'CPVC', 'UPVC', 'HDPE', 'PPR', 'GI', 'Ceramic', 'Brass', 'Stainless Steel', 'ABS', 'Acrylic',
];

export const sizes = ['15mm', '20mm', '25mm', '32mm', '40mm', '50mm', '63mm', '75mm', '90mm', '110mm', '160mm'];

export const pressureRatings = ['PN 2.5', 'PN 4', 'PN 6', 'PN 8', 'PN 10', 'PN 12.5', 'PN 16', 'Class 150'];

export const finishes = ['Glossy', 'Matte', 'Chrome', 'Brushed', 'White', 'Ivory'];

export const applications = [
  'Water Supply', 'Drainage', 'Irrigation', 'Hot Water', 'Cold Water', 'Sewage', 'Industrial', 'Domestic',
];

export const certifications = ['ISI', 'ISO 9001', 'BIS', 'NSF', 'CE', 'IGBC'];
