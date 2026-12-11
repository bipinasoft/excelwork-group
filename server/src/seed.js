// Demo content for Excelwork Group. Photos and videos are free-to-use Pexels media (https://www.pexels.com/license/),
// linked by URL. Replace them from the admin panel with the company's own photos.
import bcrypt from 'bcryptjs';
import { db } from './db.js';
import { pathToFileURL } from 'node:url';

const px = (id, w = 1600) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const pv = (id, file) => `https://videos.pexels.com/video-files/${id}/${file}`;

const settings = {
  company_name: 'Excelwork Group',
  tagline: 'Powering Odisha. Building Tomorrow.',
  footer_about: 'Excelwork Group is an Odisha-based contractor delivering electrical, civil and solar works for government departments across the state, premium event management in Bhubaneswar and Cuttack, and long-term property investments.',
  phone: '+91 90000 00000',
  phone_alt: '+91 90000 00001',
  whatsapp: '919000000000',
  email: 'info@excelworkgroup.in',
  address: 'Plot No. XX, Saheed Nagar, Bhubaneswar, Odisha 751007',
  office_hours: 'Mon – Sat, 9:30 AM – 7:00 PM',
  map_query: 'Saheed Nagar, Bhubaneswar, Odisha',
  events_phone: '+91 90000 00002',
  events_whatsapp: '919000000002',
  events_email: 'events@excelworkgroup.in',
  facebook: '', instagram: '', youtube: '', linkedin: '',
  seo_title: 'Excelwork Group | Electrical, Civil & Solar Contractor in Odisha | Event Management Bhubaneswar',
  seo_description: 'Government-registered electrical, civil and solar contractor serving districts across Odisha. Premium wedding and event management in Bhubaneswar and Cuttack. Property investments.',
};

const hero_slides = [
  { page: 'home', eyebrow: 'Electrical Contractor · Odisha', title: 'Bringing power to every corner of Odisha', subtitle: 'HT/LT lines, substations and rural electrification for government departments across the state.', media_type: 'image', media_url: px(3829454, 2400), cta_label: 'Explore our work', cta_link: '#projects' },
  { page: 'home', eyebrow: 'Agri-Power Projects', title: 'Electricity and water for the farms that feed us', subtitle: 'Connecting agricultural land to power lines and irrigation sources, for better harvests and a stronger future.', media_type: 'image', media_url: px(36832365, 2400), cta_label: 'See agri-power projects', cta_link: '#agri' },
  { page: 'home', eyebrow: 'Solar Integration', title: 'Clean energy for public spaces', subtitle: 'Solar rooftops, street lights and bus-stop shelters for government buildings and smart city projects.', media_type: 'video', media_url: pv(8851160, '8851160-hd_1920_1080_30fps.mp4'), poster_url: px(6158914, 1920), cta_label: 'Solar solutions', cta_link: '#services' },
  { page: 'home', eyebrow: 'Civil Works', title: 'Infrastructure built to last', subtitle: 'Buildings, roads and public works executed to specification, on time.', media_type: 'image', media_url: px(9372231, 2400), cta_label: 'Talk to us', cta_link: '#contact' },
  { page: 'events', eyebrow: 'Excelwork Events · Bhubaneswar & Cuttack', title: 'Celebrations crafted to be remembered', subtitle: 'Weddings, receptions and grand events at the most prestigious hotels of Bhubaneswar and Cuttack.', media_type: 'video', media_url: pv(15157547, '15157547-hd_1920_1080_25fps.mp4'), poster_url: px(4717550, 1920), cta_label: 'Plan your event', cta_link: '#event-enquiry' },
  { page: 'events', eyebrow: 'Weddings', title: 'Your wedding, our devotion', subtitle: 'From haldi to bidaai, every ritual planned with care.', media_type: 'image', media_url: px(30335822, 2400), cta_label: 'View gallery', cta_link: '#gallery' },
  { page: 'events', eyebrow: 'Venues & Decor', title: 'Grand venues. Exquisite decor.', subtitle: 'Authorised partner of leading hotels and banquet halls.', media_type: 'image', media_url: px(12688995, 2400), cta_label: 'Enquire now', cta_link: '#event-enquiry' },
];

const blocks = [
  // home
  { page: 'home', key: 'about', eyebrow: 'Who we are', title: 'One group. Five strengths. Built in Odisha.', subtitle: 'From the transmission line to the wedding mandap, we deliver with the same discipline.', body: 'Excelwork Group is a registered contractor working with Odisha government departments across multiple districts. We execute electrical, civil and solar integration projects with certified engineers and our own skilled workforce. Our Event Management division hosts weddings and corporate events at reputed hotels in Bhubaneswar and Cuttack, and our investment arm builds a growing property portfolio across the state’s fastest-growing cities.', image_url: px(2802106, 1400) },
  { page: 'home', key: 'services', eyebrow: 'What we do', title: 'Our divisions', subtitle: 'Government-grade execution across every vertical.' },
  { page: 'home', key: 'agri', eyebrow: 'Agri-Power for Odisha', title: 'When a farm gets power, a village gets a future', subtitle: 'Energising pump sets, laying LT lines to agricultural land and connecting farms to reliable water sources.', body: 'Our agricultural electrification projects take power lines and solar pumps to farmland that never had them. With assured irrigation, farmers move from one crop a year to two or three, and villages grow stronger with them.', image_url: px(20457262, 1600) },
  { page: 'home', key: 'stats', title: 'Numbers that speak' },
  { page: 'home', key: 'projects', eyebrow: 'Our work', title: 'Projects across Odisha', subtitle: 'A selection of electrical, civil, solar and agri-power works delivered for government departments.' },
  { page: 'home', key: 'events_teaser', eyebrow: 'Excelwork Events', title: 'Weddings & events at Odisha’s finest hotels', subtitle: 'Our Event Management division turns celebrations into memories, in Bhubaneswar, Cuttack and beyond.', image_url: px(4717550, 1600) },
  { page: 'home', key: 'properties', eyebrow: 'Property investments', title: 'Investing in Odisha’s growth', subtitle: 'An active portfolio of residential, commercial and land investments in growing cities.' },
  { page: 'home', key: 'clients', eyebrow: 'Trusted by', title: 'Departments & organisations we work with', subtitle: 'Registered contractor, empanelled panel member and authorised vendor.' },
  { page: 'home', key: 'districts', eyebrow: 'Our reach', title: 'Working across the districts of Odisha' },
  { page: 'home', key: 'testimonials', eyebrow: 'Testimonials', title: 'What our clients say' },
  { page: 'home', key: 'contact', eyebrow: 'Get in touch', title: 'Let’s build something together', subtitle: 'Tender support, project enquiries or partnership proposals. Our team replies within one working day.' },
  // events
  { page: 'events', key: 'intro', eyebrow: 'Welcome to Excelwork Events', title: 'Where Odisha celebrates', subtitle: 'Elegant weddings, joyous receptions and flawless corporate events.', body: 'For years, families and organisations across Bhubaneswar and Cuttack have trusted us with their most important days. We partner with the region’s most reputed and prestigious hotels and are an authorised panel member and vendor for many organisations, so you get the best venues, decor, catering and entertainment under one roof, with a single team that takes care of everything.', image_url: px(36652861, 1400) },
  { page: 'events', key: 'services', eyebrow: 'What we plan', title: 'Events we craft' },
  { page: 'events', key: 'stats', title: 'Celebrations in numbers' },
  { page: 'events', key: 'venues', eyebrow: 'Partner venues', title: 'Prestigious hotels of Bhubaneswar & Cuttack', subtitle: 'We are an authorised event partner at leading hotels and banquet venues.' },
  { page: 'events', key: 'gallery', eyebrow: 'Gallery', title: 'Moments we’ve made', subtitle: 'A glimpse of weddings, receptions and events we have curated.' },
  { page: 'events', key: 'films', eyebrow: 'Event films', title: 'Watch the celebrations' },
  { page: 'events', key: 'clients', eyebrow: 'Empanelled with', title: 'Authorised panel & vendor for' },
  { page: 'events', key: 'testimonials', eyebrow: 'Kind words', title: 'Families who trusted us' },
  { page: 'events', key: 'enquiry', eyebrow: 'Plan with us', title: 'Tell us about your celebration', subtitle: 'Share a few details and our event planner will call you within 24 hours.' },
];

const services = [
  { division: 'electrical', title: 'Electrical Contracting', details: 'HT (33 kV / 11 kV) and LT line construction\n33/11 kV substations and bay extensions\nDistribution transformer installation\nRural and household electrification\nStreet lighting and high-mast lighting\nOperation & maintenance (AMC)', icon: 'zap', summary: 'HT & LT line construction, 33/11 kV substations, transformer installation, rural electrification and street lighting for government departments.', image_url: px(12174436, 1200) },
  { division: 'civil', title: 'Civil Construction', details: 'Government office and institutional buildings\nRoads, culverts and cross-drainage works\nBoundary walls, drains and site development\nRenovation and repair works\nInternal electrification of buildings', icon: 'building', summary: 'Government buildings, roads, culverts, boundary walls and public infrastructure, delivered to specification with quality control at every stage.', image_url: px(32826199, 1200) },
  { division: 'solar', title: 'Solar Integration', details: 'Rooftop solar for government buildings\nGround-mounted solar plants\nSolar street lights and high-masts\nSolar pumps for irrigation\nSolar-powered bus-stop shelters', icon: 'sun', summary: 'Rooftop and ground-mounted solar plants, solar street lights, solar pumps and solar-powered bus-stop shelters for public spaces.', image_url: px(6158914, 1200) },
  { division: 'electrical', title: 'Agri-Power & Irrigation', details: 'Energisation of agricultural pump sets\nLT line extension to farmland\nLift-irrigation point power supply\nSolar irrigation pumps\nWater source connectivity for farms', icon: 'tractor', summary: 'Energising agricultural pump sets, laying lines to farmland and connecting fields to reliable water sources.', image_url: px(28240873, 1200) },
  { division: 'events', title: 'Event Management', details: 'Weddings and receptions\nCorporate events and conferences\nPartner hotels in Bhubaneswar and Cuttack\nDecor, catering, photography', icon: 'sparkles', summary: 'Weddings, receptions and corporate events at reputed hotels across Bhubaneswar and Cuttack.', image_url: px(30215011, 1200) },
  { division: 'property', title: 'Property Investment', details: 'Residential plots and apartments\nCommercial spaces\nLand banking in growth corridors\nJoint development partnerships', icon: 'home', summary: 'Residential, commercial and land investments in Odisha’s fastest-growing cities.', image_url: px(28304970, 1200) },
  // events division (Events page)
  { division: 'events', title: 'Weddings', icon: 'heart', summary: 'Complete wedding planning: venue, mandap, decor, rituals, catering, guest hospitality and photography.', image_url: px(17154861, 1000), sort_order: 1 },
  { division: 'events', title: 'Receptions', icon: 'sparkles', summary: 'Glamorous receptions with stage design, lighting, live music and gourmet menus.', image_url: px(14646749, 1000), sort_order: 2 },
  { division: 'events', title: 'Haldi, Mehendi & Sangeet', icon: 'flower', summary: 'Colourful pre-wedding celebrations with themed decor, choreography and entertainment.', image_url: px(35457633, 1000), sort_order: 3 },
  { division: 'events', title: 'Corporate Events', icon: 'briefcase', summary: 'Conferences, product launches, annual meets and award nights managed end to end.', image_url: px(9275222, 1000), sort_order: 4 },
  { division: 'events', title: 'Catering & Hospitality', icon: 'utensils', summary: 'Curated Odia and multi-cuisine menus with professional service staff.', image_url: px(29410669, 1000), sort_order: 5 },
  { division: 'events', title: 'Photo & Film', icon: 'camera', summary: 'Candid photography, cinematic wedding films and drone coverage.', image_url: px(28941551, 1000), sort_order: 6 },
];

const projects = [
  { category: 'agri-power', title: 'Agricultural pump-set energisation', district: 'Bargarh', department: 'Energy Department, Govt. of Odisha', year: '2025', description: 'LT line extension and energisation of agricultural pump sets for farmers across multiple blocks.', image_url: px(20457263) },
  { category: 'agri-power', title: 'Lift-irrigation power connectivity', district: 'Kalahandi', department: 'Water Resources Department', year: '2024', description: 'Power supply lines for lift-irrigation points, bringing assured water to farmland.', image_url: px(29039798) },
  { category: 'electrical', title: '33/11 kV substation & feeder works', district: 'Khordha', department: 'Power distribution utility', year: '2024', description: 'Construction of substation, bay extension and new 11 kV feeders.', image_url: px(2802106) },
  { category: 'electrical', title: 'Rural electrification of villages', district: 'Mayurbhanj', department: 'Energy Department, Govt. of Odisha', year: '2023', description: 'New HT/LT network, distribution transformers and household connections.', image_url: px(17638906) },
  { category: 'solar', title: 'Solar-powered bus-stop shelters', district: 'Bhubaneswar', department: 'Urban development authority', year: '2025', description: 'Rooftop solar with LED lighting and charging points at city bus shelters.', image_url: px(29294301) },
  { category: 'solar', title: 'Rooftop solar for government offices', district: 'Cuttack', department: 'Renewable energy agency', year: '2024', description: 'Grid-connected rooftop solar plants on district office buildings.', image_url: px(13223714) },
  { category: 'solar', title: 'Solar street lighting', district: 'Ganjam', department: 'Panchayati Raj Department', year: '2023', description: 'Stand-alone solar street lights for village roads and public places.', image_url: px(9799715), featured: 0 },
  { category: 'civil', title: 'Government office building', district: 'Sambalpur', department: 'Works Department', year: '2024', description: 'G+2 RCC office building with internal electrification.', image_url: px(30592256), featured: 0 },
  { category: 'civil', title: 'Rural road & culvert works', district: 'Koraput', department: 'Rural Works Department', year: '2023', description: 'Road strengthening and cross-drainage works.', image_url: px(19995510), featured: 0 },
];

const gallery = [
  { album: 'wedding', media_type: 'image', media_url: px(35069916, 1200), caption: 'Wedding portraits', featured: 1 },
  { album: 'wedding', media_type: 'image', media_url: px(17154861, 1200), caption: 'The bride in red', featured: 1 },
  { album: 'wedding', media_type: 'image', media_url: px(30184716, 1200), caption: 'Sacred rituals' },
  { album: 'wedding', media_type: 'image', media_url: px(28941551, 1200), caption: 'Getting ready' },
  { album: 'wedding', media_type: 'image', media_url: px(16525657, 1200), caption: 'Bridal elegance' },
  { album: 'wedding', media_type: 'image', media_url: px(30335822, 1200), caption: 'Golden hour', featured: 1 },
  { album: 'haldi-mehendi', media_type: 'image', media_url: px(35457633, 1200), caption: 'Haldi ceremony', featured: 1 },
  { album: 'haldi-mehendi', media_type: 'image', media_url: px(38259809, 1200), caption: 'Mehendi & bangles' },
  { album: 'haldi-mehendi', media_type: 'image', media_url: px(27960941, 1200), caption: 'Haldi joy' },
  { album: 'haldi-mehendi', media_type: 'image', media_url: px(35328204, 1200), caption: 'Sangeet night' },
  { album: 'decor', media_type: 'image', media_url: px(36652861, 1200), caption: 'Hotel lawn wedding setup' },
  { album: 'decor', media_type: 'image', media_url: px(17023067, 1200), caption: 'Floral staircase' },
  { album: 'decor', media_type: 'image', media_url: px(33417236, 1200), caption: 'Mandap design' },
  { album: 'reception', media_type: 'image', media_url: px(12688995, 1200), caption: 'Grand reception hall', featured: 1 },
  { album: 'reception', media_type: 'image', media_url: px(14646749, 1200), caption: 'Crystal ballroom' },
  { album: 'reception', media_type: 'image', media_url: px(19655361, 1200), caption: 'Floral chandelier' },
  { album: 'corporate', media_type: 'image', media_url: px(9275222, 1200), caption: 'Corporate conference' },
  { album: 'social', media_type: 'image', media_url: px(13230484, 1200), caption: 'Live concert night' },
  { album: 'wedding', media_type: 'video', media_url: pv(15157547, '15157547-hd_1920_1080_25fps.mp4'), poster_url: px(30184716, 1200), caption: 'Wedding fire ritual (film)', featured: 1 },
  { album: 'wedding', media_type: 'video', media_url: pv(11035010, '11035010-hd_1920_1080_24fps.mp4'), poster_url: px(28941551, 1200), caption: 'Bridal preparations (film)' },
  { album: 'haldi-mehendi', media_type: 'video', media_url: pv(12597431, '12597431-hd_1920_1080_25fps.mp4'), poster_url: px(35457633, 1200), caption: 'Bride at the ceremony (film)' },
  { album: 'decor', media_type: 'video', media_url: pv(4317216, '4317216-hd_1920_1080_25fps.mp4'), poster_url: px(17023067, 1200), caption: 'Stage decor reveal (film)' },
];

// PLACEHOLDERS: replace with the real hotels, departments and organisations from the admin panel.
const venues = [
  { name: 'Partner 5-Star Hotel', city: 'Bhubaneswar', category: '5-star hotel', image_url: px(40143061, 900) },
  { name: 'Partner Luxury Resort', city: 'Bhubaneswar', category: 'Resort & lawns', image_url: px(36652861, 900) },
  { name: 'Partner Convention Centre', city: 'Bhubaneswar', category: 'Convention hall', image_url: px(30311728, 900) },
  { name: 'Partner Heritage Hotel', city: 'Cuttack', category: 'Premium hotel', image_url: px(33852468, 900) },
  { name: 'Partner Banquet Hall', city: 'Cuttack', category: 'Banquet', image_url: px(15621210, 900) },
  { name: 'Partner Beach Resort', city: 'Puri', category: 'Beach resort', image_url: px(4717526, 900) },
];
const clients = [
  'Energy Department, Govt. of Odisha', 'Works Department, Govt. of Odisha', 'Rural Works Department', 'Water Resources Department',
  'Panchayati Raj Department', 'Housing & Urban Development', 'Renewable Energy Agency', 'Power Distribution Utility',
].map((name, i) => ({ name, kind: i % 3 === 2 ? 'empanelment' : 'client', page: 'home' }))
  .concat(['Corporate Panel Partner A', 'Corporate Panel Partner B', 'PSU Vendor Partner', 'Hospitality Partner'].map((name) => ({ name, kind: 'vendor', page: 'events' })));

const properties = [
  { title: 'Residential plots, Patia', city: 'Bhubaneswar', kind: 'land', status: 'available', description: 'Approved residential plots in a fast-growing IT corridor.', image_url: px(15422584, 1200) },
  { title: 'Commercial complex', city: 'Cuttack', kind: 'commercial', status: 'ongoing', description: 'Retail and office spaces near the city centre.', image_url: px(2834211, 1200) },
  { title: 'Premium apartments', city: 'Bhubaneswar', kind: 'residential', status: 'completed', description: 'Modern apartments with green open spaces.', image_url: px(28304970, 1200) },
  { title: 'Highway-facing land parcel', city: 'Berhampur', kind: 'land', status: 'available', description: 'Strategic land bank for mixed-use development.', image_url: px(36832365, 1200) },
];
const stats = [
  { page: 'home', label: 'Projects delivered', value: 250, suffix: '+' },
  { page: 'home', label: 'Districts served', value: 18, suffix: '+' },
  { page: 'home', label: 'Km of power lines', value: 1200, suffix: '+' },
  { page: 'home', label: 'Solar capacity installed', value: 5, suffix: ' MW' },
  { page: 'events', label: 'Weddings curated', value: 500, suffix: '+' },
  { page: 'events', label: 'Partner hotels', value: 25, suffix: '+' },
  { page: 'events', label: 'Corporate events', value: 150, suffix: '+' },
  { page: 'events', label: 'Happy guests', value: 100000, suffix: '+' },
];
const testimonials = [
  { page: 'home', name: 'Executive Engineer', role: 'Electrical Division, Govt. of Odisha', quote: 'Excelwork Group completed the feeder works ahead of schedule with excellent safety standards on site.' },
  { page: 'home', name: 'Farmer, Bargarh', role: 'Agri-power beneficiary', quote: 'After our pump got power, we now grow two crops a year. It changed our family’s income.' },
  { page: 'home', name: 'Project Officer', role: 'Renewable energy project', quote: 'Professional team, clean installation and prompt after-sales support for our solar sites.' },
  { page: 'events', name: 'Priyanka & Sandeep', role: 'Wedding, Bhubaneswar', quote: 'Every ritual was handled so beautifully. Our families could simply enjoy the wedding.' },
  { page: 'events', name: 'HR Head', role: 'Corporate annual meet, Cuttack', quote: 'Flawless coordination with the hotel and a stunning stage. Our team still talks about it.' },
  { page: 'events', name: 'Mohapatra Family', role: 'Reception, Cuttack', quote: 'The decor was breathtaking and the food was loved by every guest.' },
];
const districts = ['Khordha', 'Cuttack', 'Puri', 'Ganjam', 'Balasore', 'Bhadrak', 'Jajpur', 'Kendrapara', 'Jagatsinghpur', 'Dhenkanal', 'Angul', 'Sambalpur', 'Bargarh', 'Bolangir', 'Kalahandi', 'Koraput', 'Mayurbhanj', 'Keonjhar', 'Sundargarh', 'Nayagarh'].map((name) => ({ name }));


// ---- Inner pages (About, Services, Our Work) ----
const pageSlides = [
  { page: 'about', eyebrow: 'About Excelwork Group', title: 'Rooted in Odisha. Building its future.', subtitle: 'A government-registered contractor and diversified group serving the state since its founding.', media_type: 'image', media_url: px(38222407, 2400), cta_label: 'Our story', cta_link: '#story' },
  { page: 'services', eyebrow: 'Our services', title: 'Electrical, civil and solar works, end to end', subtitle: 'From survey and design to execution, testing and maintenance, for government departments across Odisha.', media_type: 'image', media_url: px(12174436, 2400), cta_label: 'Explore services', cta_link: '#all-services' },
  { page: 'work', eyebrow: 'Our work', title: 'Projects that power Odisha', subtitle: 'Substations, rural electrification, solar sites and civil works across the districts of the state.', media_type: 'video', media_url: pv(10579236, '10579236-hd_1920_1080_24fps.mp4'), poster_url: px(17638906, 1920), cta_label: 'View projects', cta_link: '#portfolio' },
];
const pageBlocks = [
  { page: 'about', key: 'story', eyebrow: 'Our story', title: 'From a local contractor to a multi-division group', subtitle: 'Built on government-grade discipline and Odia values of trust and hard work.', body: 'Excelwork Group began as an electrical contractor executing line and substation works for state departments. As our teams grew, so did the trust placed in us: today we deliver civil construction, solar integration and agricultural electrification across many districts of Odisha.\nThe same commitment to planning and quality led us into event management, where we now host weddings and corporate events at the finest hotels of Bhubaneswar and Cuttack, and into long-term property investment in the state’s growing cities.', image_url: px(19843349, 1400) },
  { page: 'about', key: 'values', eyebrow: 'What drives us', title: 'Our values', subtitle: 'The principles behind every project and every celebration.', body: 'Safety first | Every site follows strict safety practices for our workforce and the public.\nQuality that lasts | Materials and workmanship that meet department specifications and beyond.\nOn-time delivery | Planning, own workforce and equipment keep projects on schedule.\nTransparency | Clear documentation, measurements and billing for every job.\nRooted in Odisha | Local teams who understand the land, the people and the seasons.\nCare in celebrations | The same discipline that builds substations makes weddings flawless.' },
  { page: 'about', key: 'stats', title: 'At a glance' },
  { page: 'about', key: 'leadership', eyebrow: 'Leadership', title: 'A message from our founder', subtitle: 'Founder & Managing Director', body: '“Every line we draw, every building we raise and every celebration we host carries our name. We work so that a village gets light, a farmer gets water and a family gets a day they never forget. That is what Excelwork means to us.”', image_url: px(24525165, 1000) },
  { page: 'about', key: 'clients', eyebrow: 'Trusted by', title: 'Departments & organisations we serve' },
  { page: 'about', key: 'districts', eyebrow: 'Our reach', title: 'Present across Odisha' },
  { page: 'about', key: 'cta', title: 'Have a project or tender in mind?', subtitle: 'Talk to our team about your requirement.' },
  { page: 'services', key: 'intro', eyebrow: 'What we do', title: 'One team for the complete job', subtitle: 'Survey, design, supply, erection, testing, commissioning and maintenance under one roof.' },
  { page: 'services', key: 'process', eyebrow: 'How we work', title: 'Our process', subtitle: 'A clear, documented path from survey to handover.', body: 'Survey & estimate | Site survey, load study and detailed estimate as per department norms.\nDesign & approvals | Drawings, material approvals and safety planning.\nSupply & execution | Quality materials and our own skilled crews on site.\nTesting & commissioning | Inspection, testing and handover with full documentation.\nMaintenance | Post-completion support and annual maintenance contracts.' },
  { page: 'services', key: 'cta', title: 'Need a quotation or tender support?', subtitle: 'Share your requirement and our engineers will get back within one working day.' },
  { page: 'work', key: 'portfolio', eyebrow: 'Portfolio', title: 'Selected projects', subtitle: 'Filter by type of work or district.' },
  { page: 'work', key: 'stats', title: 'Our work in numbers' },
  { page: 'work', key: 'testimonials', eyebrow: 'Client feedback', title: 'What departments say' },
  { page: 'work', key: 'cta', title: 'Let’s build your next project', subtitle: 'From a single feeder to a district-wide programme.' },
];
const pageStats = [
  { page: 'about', label: 'Years of experience', value: 15, suffix: '+' },
  { page: 'about', label: 'Skilled workforce', value: 300, suffix: '+' },
  { page: 'about', label: 'Districts served', value: 18, suffix: '+' },
  { page: 'about', label: 'Business divisions', value: 5, suffix: '' },
  { page: 'work', label: 'Projects delivered', value: 250, suffix: '+' },
  { page: 'work', label: 'Substations built', value: 20, suffix: '+' },
  { page: 'work', label: 'Villages electrified', value: 400, suffix: '+' },
  { page: 'work', label: 'Solar sites', value: 120, suffix: '+' },
];
const pageServices = [
  { page: 'services', division: 'electrical', title: 'Operation & Maintenance', icon: 'hard-hat', summary: 'Annual maintenance contracts for substations, lines and street lighting with quick-response teams.', details: 'Preventive maintenance schedules\n24×7 breakdown response\nTransformer servicing\nEnergy audits', image_url: px(33531820, 1200) },
  { page: 'services', division: 'electrical', title: 'Street & High-Mast Lighting', icon: 'lightbulb', summary: 'LED street lighting and high-mast installations for towns, highways and public spaces.', details: 'LED retrofits\nHigh-mast towers\nSmart lighting controls\nSolar hybrid options', image_url: px(9799715, 1200) },
  { page: 'services', division: 'civil', title: 'Water & Drainage Works', icon: 'droplets', summary: 'Drains, water supply lines and site development for public works.', details: 'Storm-water drains\nWater supply pipelines\nSite levelling and development', image_url: px(30580527, 1200) },
];

function insertAll(table, rows) {
  rows.forEach((row, i) => {
    const data = { ...row, sort_order: row.sort_order || i + 1 };
    const cols = Object.keys(data);
    db.prepare(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...Object.values(data));
  });
}


// Adds content for pages introduced after the first install, without touching existing data.
function seedNewPages() {
  for (const page of ['about', 'services', 'work']) {
    if (db.prepare('SELECT COUNT(*) n FROM blocks WHERE page = ?').get(page).n) continue;
    db.exec('BEGIN');
    try {
      insertAll('blocks', pageBlocks.filter((b) => b.page === page));
      insertAll('hero_slides', pageSlides.filter((b) => b.page === page));
      insertAll('stats', pageStats.filter((b) => b.page === page));
      if (page === 'services') insertAll('services', pageServices.map((x, i) => ({ ...x, sort_order: 50 + i })));
      db.exec('COMMIT');
      console.log(`Seeded content for the ${page} page.`);
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  // fill service details for older installs
  const upd = db.prepare("UPDATE services SET details = ? WHERE title = ? AND (details IS NULL OR details = '')");
  for (const sv of services) if (sv.details) upd.run(sv.details, sv.title);
}

export async function seedIfEmpty({ force = false } = {}) {
  const empty = db.prepare('SELECT COUNT(*) n FROM blocks').get().n === 0;
  if (empty || force) {
    db.exec('BEGIN');
    try {
      if (force) for (const t of ['hero_slides', 'blocks', 'services', 'projects', 'gallery', 'venues', 'clients', 'properties', 'stats', 'testimonials', 'districts', 'settings']) db.exec(`DELETE FROM ${t}`);
      const up = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
      for (const [k, v] of Object.entries(settings)) up.run(k, v);
      insertAll('hero_slides', hero_slides);
      insertAll('blocks', blocks);
      insertAll('services', services.map((s, i) => ({ ...s, page: i < 6 ? 'home' : 'events', sort_order: s.sort_order || i + 1 })));
      insertAll('projects', projects);
      insertAll('gallery', gallery);
      insertAll('venues', venues);
      insertAll('clients', clients);
      insertAll('properties', properties);
      insertAll('stats', stats);
      insertAll('testimonials', testimonials);
      insertAll('districts', districts);
      db.exec('COMMIT');
      console.log('Seeded demo content.');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  }
  seedNewPages();
  const admins = db.prepare('SELECT COUNT(*) n FROM admin_users').get().n;
  if (!admins && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD.startsWith('CHANGE_ME')) {
    db.prepare('INSERT INTO admin_users (email, password_hash) VALUES (?, ?)').run(process.env.ADMIN_EMAIL, bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12));
    console.log(`Created admin user ${process.env.ADMIN_EMAIL} (password from .env). Change it after first login.`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await seedIfEmpty({ force: process.argv.includes('--force') });
}
