import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const STORAGE_KEY = 'jmc-lang';

const getInitialLang = (): string => {
  if (typeof window === 'undefined') return 'en';
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'en' || saved === 'gu') return saved;
  return 'en';
};

const en = {
  nav: {
    home: 'Home', products: 'Products', projects: 'Projects', showrooms: 'Showrooms',
    blog: 'Blog', about: 'About', contact: 'Contact', resources: 'Resources',
    account: 'Account', quote: 'Quote', cart: 'Cart', wishlist: 'Wishlist', compare: 'Compare',
    dealerInquiry: 'Dealer Inquiry', quotationStatus: 'Quotation Status', faq: 'FAQ',
  },
  categories: {
    pipes: 'Pipes', fittings: 'Fittings', valves: 'Valves', 'sanitary-ware': 'Sanitary Ware',
    'bathroom-fixtures': 'Bathroom Fixtures', 'plumbing-accessories': 'Plumbing Accessories',
  },
  common: {
    search: 'Search products, brands, SKUs...', requestQuote: 'Request Quote', addToQuote: 'Add to Quote',
    addToCart: 'Add to Cart', whatsapp: 'WhatsApp', call: 'Call', getDirections: 'Get Directions',
    viewAll: 'View All', readMore: 'Read More', learnMore: 'Learn More', submit: 'Submit',
    cancel: 'Cancel', reset: 'Reset', apply: 'Apply', filters: 'Filters', sort: 'Sort',
    price: 'Price', brand: 'Brand', material: 'Material', size: 'Size', category: 'Category',
    inStock: 'In Stock', lowStock: 'Low Stock', outOfStock: 'Out of Stock', madeToOrder: 'Made to Order',
    requestQuoteCta: 'Request a Quote', bulkQuote: 'Bulk / Project Quote', newArrivals: 'New Arrivals',
    bestSellers: 'Best Sellers', featured: 'Featured Products', brands: 'Our Brands',
    testimonials: 'What Our Customers Say', certifications: 'Certifications & Trust',
    showroomLocator: 'Find a Showroom', viewProducts: 'View Products', shopNow: 'Shop Now',
    perUnit: 'per unit', gstInfo: '+18% GST', moq: 'MOQ', warranty: 'Warranty', sku: 'SKU',
    relatedProducts: 'Related Products', frequentlyBought: 'Frequently Bought Together',
    description: 'Description', specifications: 'Specifications', downloads: 'Downloads', reviews: 'Reviews',
    noResults: 'No products found', tryResetting: 'Try adjusting your filters or search.',
    compare: 'Compare', addToWishlist: 'Add to Wishlist', removeFromWishlist: 'Remove from Wishlist',
    quickActions: 'Quick Actions', emptyWishlist: 'Your wishlist is empty',
    emptyCompare: 'No products to compare', emptyQuote: 'Your quote basket is empty',
    removeFromQuote: 'Remove', quantity: 'Quantity', total: 'Total', remove: 'Remove',
    continueShopping: 'Continue Shopping', browseProducts: 'Browse Products',
    allCategories: 'All Categories', allBrands: 'All Brands', allMaterials: 'All Materials',
    allSizes: 'All Sizes', priceRange: 'Price Range', availability: 'Availability',
    pressureRating: 'Pressure Rating', finish: 'Finish', application: 'Application',
    type: 'Type', certification: 'Certification', residential: 'Residential', commercial: 'Commercial',
    relevance: 'Relevance', priceLowHigh: 'Price: Low to High', priceHighLow: 'Price: High to Low',
    popularity: 'Popularity', newest: 'Newest', showing: 'Showing', of: 'of', results: 'results',
    activeFilters: 'Active Filters', clearAll: 'Clear All', sortBy: 'Sort by',
  },
  quote: {
    title: 'Request a Quote', subtitle: 'Submit your requirements and get a quote within 24 hours',
    projectName: 'Project Name', projectLocation: 'Project Location', deliveryDate: 'Required Delivery Date',
    instructions: 'Special Instructions', contactName: 'Contact Name', contactPhone: 'Mobile Number',
    contactEmail: 'Email', gstin: 'GSTIN (optional)', uploadBoq: 'Upload BOQ (PDF/Excel)',
    addProduct: 'Add Product', addManually: 'Add Manually', product: 'Product', qty: 'Qty',
    submitQuote: 'Submit Quote Request', success: 'Quote submitted successfully!',
    referenceNo: 'Your reference number', trackQuote: 'Track your quotation',
    quoteBasket: 'Quote Basket', items: 'items', viewQuote: 'View Quote Basket',
    empty: 'Your quote basket is empty. Browse products and add items to request a quote.',
  },
  footer: {
    branches: 'Our Branches', quickLinks: 'Quick Links', policies: 'Policies',
    contactUs: 'Contact Us', about: 'About JMC', follow: 'Follow Us',
    privacy: 'Privacy Policy', terms: 'Terms & Conditions', shipping: 'Shipping & Delivery',
    returns: 'Return & Refund', warranty: 'Warranty', rights: 'All rights reserved.',
  },
  home: {
    heroTitle: 'Quality Pipes, Fittings & Sanitary Ware',
    heroSubtitle: 'Wholesale & retail supplier across Gujarat. Trusted brands, bulk pricing, fast delivery.',
    shopByCategory: 'Shop by Category', yearsService: 'Years of Service', projectsDelivered: 'Projects Delivered',
    productsInStock: 'Products in Stock', branches: 'Branches across Gujarat',
  },
  showroom: {
    title: 'Showrooms & Branches', subtitle: 'Find us across Gujarat',
    searchByCity: 'Search by city, district or pincode', pincodeCheck: 'Delivery Pincode Checker',
    enterPincode: 'Enter pincode', check: 'Check', serviceable: 'Serviceable',
    deliveryCharge: 'Delivery Charge', estimatedDelivery: 'Estimated Delivery', servingBranch: 'Serving Branch',
    notServiceable: 'Sorry, we do not currently deliver to this pincode.',
  },
  dealer: {
    title: 'Dealer & Wholesale Inquiry', subtitle: 'Partner with JMC for wholesale and dealership opportunities',
    businessName: 'Business Name', contactPerson: 'Contact Person', mobile: 'Mobile Number',
    email: 'Email', gstin: 'GSTIN', address: 'Business Address', businessType: 'Business Type',
    expectedVolume: 'Expected Monthly Volume', uploadDocs: 'Upload Documents (GST cert, ID proof)',
    submit: 'Submit Application', dealer: 'Dealer', distributor: 'Distributor', contractor: 'Contractor',
    builder: 'Builder', other: 'Other', status: 'Application Status',
    submitted: 'Submitted', underReview: 'Under Review', approved: 'Approved', rejected: 'Rejected',
    infoRequired: 'Information Required',
  },
  account: {
    login: 'Login', register: 'Register', dashboard: 'Dashboard', orders: 'Orders',
    quotations: 'Quotations', addresses: 'Addresses', businessDetails: 'Business / GST Details',
    invoices: 'Invoices', returns: 'Returns & Support', logout: 'Logout',
    emailOrMobile: 'Email or Mobile', password: 'Password', otp: 'Enter OTP',
    sendOtp: 'Send OTP', verifyOtp: 'Verify OTP', forgotPassword: 'Forgot Password?',
    welcome: 'Welcome back', createAccount: 'Create your account', verificationStatus: 'Verification Status',
    verified: 'Verified Dealer', pending: 'Pending', customerPricing: 'Dealer pricing active',
  },
  checkout: {
    cart: 'Your Cart', checkout: 'Checkout', subtotal: 'Subtotal', gst: 'GST (18%)',
    delivery: 'Delivery Charge', total: 'Estimated Total', coupon: 'Coupon Code',
    applyCoupon: 'Apply', saveForLater: 'Save for Later', empty: 'Your cart is empty',
    guest: 'Guest Checkout', signIn: 'Sign In', deliveryAddress: 'Delivery Address',
    storePickup: 'Store Pickup', orderNotes: 'Order Notes', paymentMethod: 'Payment Method',
    upi: 'UPI', card: 'Card', netbanking: 'Net Banking', wallet: 'Wallets', cod: 'Cash on Delivery',
    creditTerms: 'Credit Terms (approved dealers)', placeOrder: 'Place Order',
    orderConfirmed: 'Order Confirmed!', orderNo: 'Order Number', orderTracking: 'Track Order',
    continueShopping: 'Continue Shopping',
  },
};

const gu: typeof en = {
  nav: {
    home: 'હોમ', products: 'ઉત્પાદનો', projects: 'પ્રોજેક્ટ્સ', showrooms: 'શોરૂમ',
    blog: 'બ્લોગ', about: 'અમારા વિશે', contact: 'સંપર્ક', resources: 'સંસાધનો',
    account: 'એકાઉન્ટ', quote: 'ક્વોટ', cart: 'કાર્ટ', wishlist: 'વિશલિસ્ટ', compare: 'સરખામણી',
    dealerInquiry: 'ડીલર ઇન્ક્વાયરી', quotationStatus: 'ક્વોટેશન સ્ટેટસ', faq: 'પ્રશ્નો',
  },
  categories: {
    pipes: 'પાઇપ', fittings: 'ફિટિંગ્સ', valves: 'વાલ્વ', 'sanitary-ware': 'સેનિટરી વેર',
    'bathroom-fixtures': 'બાથરૂમ ફિક્સર્સ', 'plumbing-accessories': 'પ્લમ્બિંગ એક્સેસરીઝ',
  },
  common: {
    search: 'ઉત્પાદનો, બ્રાન્ડ્સ, SKU શોધો...', requestQuote: 'ક્વોટ માંગો', addToQuote: 'ક્વોટમાં ઉમેરો',
    addToCart: 'કાર્ટમાં ઉમેરો', whatsapp: 'WhatsApp', call: 'કૉલ', getDirections: 'દિશા મેળવો',
    viewAll: 'બધું જુઓ', readMore: 'વધુ વાંચો', learnMore: 'વધુ જાણો', submit: 'સબમિટ',
    cancel: 'રદ કરો', reset: 'રીસેટ', apply: 'લાગુ', filters: 'ફિલ્ટર', sort: 'ક્રમ',
    price: 'કિંમત', brand: 'બ્રાન્ડ', material: 'મટીરિયલ', size: 'સાઇઝ', category: 'કેટેગરી',
    inStock: 'સ્ટોકમાં', lowStock: 'ઓછો સ્ટોક', outOfStock: 'સ્ટોકમાં નથી', madeToOrder: 'ઓર્ડર મુજબ',
    requestQuoteCta: 'ક્વોટ માંગો', bulkQuote: 'બલ્ક / પ્રોજેક્ટ ક્વોટ', newArrivals: 'નવા આવ્યા',
    bestSellers: 'બેસ્ટ સેલર', featured: 'ફીચર્ડ ઉત્પાદનો', brands: 'અમારી બ્રાન્ડ્સ',
    testimonials: 'ગ્રાહકો શું કહે છે', certifications: 'પ્રમાણપત્રો અને વિશ્વાસ',
    showroomLocator: 'શોરૂમ શોધો', viewProducts: 'ઉત્પાદનો જુઓ', shopNow: 'હમણાં ખરીદો',
    perUnit: 'પ્રતિ યુનિટ', gstInfo: '+18% GST', moq: 'ન્યૂનતમ ઓર્ડર', warranty: 'વોરંટી', sku: 'SKU',
    relatedProducts: 'સંબંધિત ઉત્પાદનો', frequentlyBought: 'વારંવાર સાથે ખરીદાય છે',
    description: 'વર્ણન', specifications: 'સ્પેસિફિકેશન', downloads: 'ડાઉનલોડ', reviews: 'રિવ્યૂ',
    noResults: 'કોઈ ઉત્પાદનો મળ્યા નથી', tryResetting: 'તમારા ફિલ્ટર અથવા શોધ બદલો.',
    compare: 'સરખામણી', addToWishlist: 'વિશલિસ્ટમાં ઉમેરો', removeFromWishlist: 'વિશલિસ્ટમાંથી દૂર કરો',
    quickActions: 'ઝડપી ક્રિયાઓ', emptyWishlist: 'તમારી વિશલિસ્ટ ખાલી છે',
    emptyCompare: 'સરખામણી માટે કોઈ ઉત્પાદનો નથી', emptyQuote: 'તમારી ક્વોટ બાસ્કેટ ખાલી છે',
    removeFromQuote: 'દૂર કરો', quantity: 'જથ્થો', total: 'કુલ', remove: 'દૂર કરો',
    continueShopping: 'ખરીદી ચાલુ રાખો', browseProducts: 'ઉત્પાદનો જુઓ',
    allCategories: 'બધી કેટેગરી', allBrands: 'બધી બ્રાન્ડ', allMaterials: 'બધા મટીરિયલ',
    allSizes: 'બધી સાઇઝ', priceRange: 'કિંમત રેન્જ', availability: 'ઉપલબ્ધતા',
    pressureRating: 'પ્રેશર રેટિંગ', finish: 'ફિનિશ', application: 'એપ્લિકેશન',
    type: 'પ્રકાર', certification: 'પ્રમાણપત્ર', residential: 'રેસિડેન્શિયલ', commercial: 'કોમર્શિયલ',
    relevance: 'પ્રસ્તુતતા', priceLowHigh: 'કિંમત: ઓછીથી વધુ', priceHighLow: 'કિંમત: વધુથી ઓછી',
    popularity: 'લોકપ્રિયતા', newest: 'નવીનતમ', showing: 'બતાવી રહ્યું છે', of: 'માંથી', results: 'પરિણામો',
    activeFilters: 'સક્રિય ફિલ્ટર', clearAll: 'બધું સાફ કરો', sortBy: 'ક્રમ અનુસાર',
  },
  quote: {
    title: 'ક્વોટ માંગો', subtitle: 'તમારી જરૂરિયાતો સબમિટ કરો અને 24 કલાકમાં ક્વોટ મેળવો',
    projectName: 'પ્રોજેક્ટ નામ', projectLocation: 'પ્રોજેક્ટ સ્થાન', deliveryDate: 'જરૂરી ડિલિવરી તારીખ',
    instructions: 'વિશેષ સૂચનો', contactName: 'સંપર્ક નામ', contactPhone: 'મોબાઇલ નંબર',
    contactEmail: 'ઇમેઇલ', gstin: 'GSTIN (વૈકલ્પિક)', uploadBoq: 'BOQ અપલોડ કરો (PDF/Excel)',
    addProduct: 'ઉત્પાદન ઉમેરો', addManually: 'જાતે ઉમેરો', product: 'ઉત્પાદન', qty: 'જથ્થો',
    submitQuote: 'ક્વોટ વિનંતી સબમિટ કરો', success: 'ક્વોટ સફળતાપૂર્વક સબમિટ થયું!',
    referenceNo: 'તમારો રેફરન્સ નંબર', trackQuote: 'તમારું ક્વોટેશન ટ્રેક કરો',
    quoteBasket: 'ક્વોટ બાસ્કેટ', items: 'વસ્તુઓ', viewQuote: 'ક્વોટ બાસ્કેટ જુઓ',
    empty: 'તમારી ક્વોટ બાસ્કેટ ખાલી છે. ઉત્પાદનો જુઓ અને ક્વોટ માટે વસ્તુઓ ઉમેરો.',
  },
  footer: {
    branches: 'અમારી બ્રાન્ચો', quickLinks: 'ઝડપી લિંક્સ', policies: 'પોલિસીઝ',
    contactUs: 'સંપર્ક કરો', about: 'JMC વિશે', follow: 'અમને ફોલો કરો',
    privacy: 'ગોપનીયતા પોલિસી', terms: 'નિયમો અને શરતો', shipping: 'શિપિંગ અને ડિલિવરી',
    returns: 'રિટર્ન અને રિફંડ', warranty: 'વોરંટી', rights: 'બધા હક અનામત.',
  },
  home: {
    heroTitle: 'ગુણવત્તાવાળા પાઇપ, ફિટિંગ્સ અને સેનિટરી વેર',
    heroSubtitle: 'ગુજરાતમાં હોલસેલ અને રિટેલ સપ્લાયર. વિશ્વસનીય બ્રાન્ડ્સ, બલ્ક પ્રાઇસિંગ, ઝડપી ડિલિવરી.',
    shopByCategory: 'કેટેગરી પ્રમાણે ખરીદો', yearsService: 'વર્ષની સેવા', projectsDelivered: 'પ્રોજેક્ટ્સ ડિલિવર',
    productsInStock: 'ઉત્પાદનો સ્ટોકમાં', branches: 'ગુજરાતમાં બ્રાન્ચો',
  },
  showroom: {
    title: 'શોરૂમ અને બ્રાન્ચો', subtitle: 'ગુજરાતમાં અમને શોધો',
    searchByCity: 'શહેર, જિલ્લા અથવા પિનકોડ દ્વારા શોધો', pincodeCheck: 'ડિલિવરી પિનકોડ ચેકર',
    enterPincode: 'પિનકોડ દાખલ કરો', check: 'ચેક', serviceable: 'સેવા ઉપલબ્ધ',
    deliveryCharge: 'ડિલિવરી ચાર્જ', estimatedDelivery: 'અનુમાનિત ડિલિવરી', servingBranch: 'સેવા આપતી બ્રાન્ચ',
    notServiceable: 'માફ કરો, અમે હાલમાં આ પિનકોડ પર ડિલિવરી કરતા નથી.',
  },
  dealer: {
    title: 'ડીલર અને હોલસેલ ઇન્ક્વાયરી', subtitle: 'હોલસેલ અને ડીલરશિપ તકો માટે JMC સાથે જોડાઓ',
    businessName: 'બિઝનેસ નામ', contactPerson: 'સંપર્ક વ્યક્તિ', mobile: 'મોબાઇલ નંબર',
    email: 'ઇમેઇલ', gstin: 'GSTIN', address: 'બિઝનેસ સરનામું', businessType: 'બિઝનેસ પ્રકાર',
    expectedVolume: 'અપેક્ષિત માસિક વોલ્યુમ', uploadDocs: 'દસ્તાવેજો અપલોડ કરો',
    submit: 'એપ્લિકેશન સબમિટ કરો', dealer: 'ડીલર', distributor: 'ડિસ્ટ્રિબ્યુટર', contractor: 'કોન્ટ્રાક્ટર',
    builder: 'બિલ્ડર', other: 'અન્ય', status: 'એપ્લિકેશન સ્ટેટસ',
    submitted: 'સબમિટ થયું', underReview: 'સમીક્ષા હેઠળ', approved: 'મંજૂર', rejected: 'નકારાયું',
    infoRequired: 'માહિતી જરૂરી',
  },
  account: {
    login: 'લોગિન', register: 'રજિસ્ટર', dashboard: 'ડેશબોર્ડ', orders: 'ઓર્ડર',
    quotations: 'ક્વોટેશન', addresses: 'સરનામાં', businessDetails: 'બિઝનેસ / GST વિગતો',
    invoices: 'ઇન્વોઇસ', returns: 'રિટર્ન અને સપોર્ટ', logout: 'લોગઆઉટ',
    emailOrMobile: 'ઇમેઇલ અથવા મોબાઇલ', password: 'પાસવર્ડ', otp: 'OTP દાખલ કરો',
    sendOtp: 'OTP મોકલો', verifyOtp: 'OTP ચકાસો', forgotPassword: 'પાસવર્ડ ભૂલી ગયા?',
    welcome: 'પાછા સ્વાગત છે', createAccount: 'તમારું એકાઉન્ટ બનાવો', verificationStatus: 'ચકાસણી સ્ટેટસ',
    verified: 'ચકાસાયેલ ડીલર', pending: 'બાકી', customerPricing: 'ડીલર પ્રાઇસિંગ સક્રિય',
  },
  checkout: {
    cart: 'તમારું કાર્ટ', checkout: 'ચેકઆઉટ', subtotal: 'સબટોટલ', gst: 'GST (18%)',
    delivery: 'ડિલિવરી ચાર્જ', total: 'અનુમાનિત કુલ', coupon: 'કૂપન કોડ',
    applyCoupon: 'લાગુ', saveForLater: 'પછી માટે સાચવો', empty: 'તમારું કાર્ટ ખાલી છે',
    guest: 'ગેસ્ટ ચેકઆઉટ', signIn: 'સાઇન ઇન', deliveryAddress: 'ડિલિવરી સરનામું',
    storePickup: 'સ્ટોર પિકઅપ', orderNotes: 'ઓર્ડર નોંધ', paymentMethod: 'ચુકવણી પદ્ધતિ',
    upi: 'UPI', card: 'કાર્ડ', netbanking: 'નેટ બેંકિંગ', wallet: 'વોલેટ', cod: 'કેશ ઓન ડિલિવરી',
    creditTerms: 'ક્રેડિટ ટર્મ્સ (મંજૂર ડીલર્સ)', placeOrder: 'ઓર્ડર કરો',
    orderConfirmed: 'ઓર્ડર પુષ્ટિ!', orderNo: 'ઓર્ડર નંબર', orderTracking: 'ઓર્ડર ટ્રેક કરો',
    continueShopping: 'ખરીદી ચાલુ રાખો',
  },
};

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, gu: { translation: gu } },
  lng: getInitialLang(),
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export const changeLanguage = (lng: string) => {
  i18n.changeLanguage(lng);
  localStorage.setItem(STORAGE_KEY, lng);
  document.documentElement.lang = lng;
};

export default i18n;
