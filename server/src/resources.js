// Single source of truth for every admin-managed content type.
// The DB schema, server-side validation and the admin UI forms are all generated from this file.
//
// field types: text | textarea | richtext | number | bool | select | media | date | url
// `public: false` resources are never exposed through /api/content.

const common = {
  sort_order: { type: 'number', label: 'Sort order', default: 0 },
  active: { type: 'bool', label: 'Visible on site', default: 1 },
};

export const PAGES = ['home', 'about', 'services', 'work', 'events'];

export const resources = {
  hero_slides: {
    label: 'Hero slides',
    group: 'Content',
    help: 'Cinematic full-screen slides at the top of each page. Use an image, or a video (MP4) for motion.',
    list: ['page', 'title', 'media_type', 'active'],
    fields: {
      page: { type: 'select', label: 'Page', options: PAGES, required: true, default: 'home' },
      eyebrow: { type: 'text', label: 'Small heading', max: 80 },
      title: { type: 'text', label: 'Title', required: true, max: 140 },
      subtitle: { type: 'textarea', label: 'Subtitle', max: 400 },
      media_type: { type: 'select', label: 'Media type', options: ['image', 'video'], default: 'image' },
      media_url: { type: 'media', label: 'Image / video', required: true },
      poster_url: { type: 'media', label: 'Video poster image (optional)' },
      cta_label: { type: 'text', label: 'Button label', max: 40 },
      cta_link: { type: 'text', label: 'Button link', max: 200 },
      ...common,
    },
  },

  blocks: {
    label: 'Page sections',
    group: 'Content',
    help: 'Headings and text for every section. Untick "Visible" to hide a whole section. For list sections (About → values, Services → process) write one item per line in Body as: Title | description.',
    list: ['page', 'key', 'title', 'active'],
    fields: {
      page: { type: 'select', label: 'Page', options: PAGES, required: true, default: 'home' },
      key: { type: 'text', label: 'Section key (do not change)', required: true, max: 60 },
      eyebrow: { type: 'text', label: 'Small heading', max: 80 },
      title: { type: 'text', label: 'Title', max: 160 },
      subtitle: { type: 'textarea', label: 'Subtitle', max: 600 },
      body: { type: 'textarea', label: 'Body text', max: 4000 },
      image_url: { type: 'media', label: 'Image' },
      ...common,
    },
  },

  services: {
    label: 'Services',
    group: 'Content',
    help: 'Service cards. "home" cards show on the Home page AND the Services page; "services" cards show only on the Services page; "events" cards show on the Event Management page.',
    list: ['page', 'division', 'title', 'active'],
    fields: {
      page: { type: 'select', label: 'Show on page', options: PAGES, required: true, default: 'home' },
      division: {
        type: 'select', label: 'Division', required: true, default: 'electrical',
        options: ['electrical', 'civil', 'solar', 'property', 'events'],
      },
      title: { type: 'text', label: 'Title', required: true, max: 100 },
      summary: { type: 'textarea', label: 'Summary', max: 600 },
      details: { type: 'textarea', label: 'What is included (one point per line, shown on Services page)', max: 2000 },
      icon: {
        type: 'select', label: 'Icon', default: 'zap',
        options: ['zap', 'building', 'sun', 'home', 'sparkles', 'droplets', 'tractor', 'lightbulb', 'hard-hat', 'road', 'heart', 'music', 'briefcase', 'utensils', 'camera', 'flower'],
      },
      image_url: { type: 'media', label: 'Image' },
      ...common,
    },
  },

  projects: {
    label: 'Projects',
    group: 'Content',
    help: 'Completed and ongoing works. All appear on the Our Work page; ticked "Show on home page" ones also appear on Home.',
    list: ['category', 'title', 'district', 'active'],
    fields: {
      category: { type: 'select', label: 'Category', required: true, default: 'electrical', options: ['electrical', 'civil', 'solar', 'agri-power'] },
      title: { type: 'text', label: 'Title', required: true, max: 140 },
      district: { type: 'text', label: 'District / location', max: 80 },
      department: { type: 'text', label: 'Client / department', max: 140 },
      year: { type: 'text', label: 'Year', max: 10 },
      description: { type: 'textarea', label: 'Description', max: 1200 },
      image_url: { type: 'media', label: 'Image', required: true },
      featured: { type: 'bool', label: 'Show on home page', default: 1 },
      ...common,
    },
  },

  gallery: {
    label: 'Event gallery',
    group: 'Events',
    help: 'Photos and videos for the Event gallery. Videos can be MP4 uploads or links.',
    list: ['album', 'media_type', 'caption', 'active'],
    fields: {
      album: { type: 'select', label: 'Album', required: true, default: 'wedding', options: ['wedding', 'reception', 'haldi-mehendi', 'decor', 'corporate', 'social'] },
      media_type: { type: 'select', label: 'Type', options: ['image', 'video'], default: 'image' },
      media_url: { type: 'media', label: 'Photo / video', required: true },
      poster_url: { type: 'media', label: 'Video poster (optional)' },
      caption: { type: 'text', label: 'Caption', max: 160 },
      featured: { type: 'bool', label: 'Show on home page', default: 0 },
      ...common,
    },
  },

  venues: {
    label: 'Partner hotels & venues',
    group: 'Events',
    help: 'Hotels and venues where events are conducted.',
    list: ['name', 'city', 'active'],
    fields: {
      name: { type: 'text', label: 'Name', required: true, max: 120 },
      city: { type: 'select', label: 'City', options: ['Bhubaneswar', 'Cuttack', 'Puri', 'Other'], default: 'Bhubaneswar' },
      category: { type: 'text', label: 'Category (e.g. 5-star, Banquet, Resort)', max: 60 },
      image_url: { type: 'media', label: 'Image / logo' },
      ...common,
    },
  },

  clients: {
    label: 'Clients & empanelments',
    group: 'Content',
    help: 'Departments and organisations you are a registered contractor, panel member or vendor for.',
    list: ['name', 'kind', 'active'],
    fields: {
      name: { type: 'text', label: 'Name', required: true, max: 140 },
      kind: { type: 'select', label: 'Type', options: ['client', 'empanelment', 'vendor'], default: 'client' },
      logo_url: { type: 'media', label: 'Logo' },
      page: { type: 'select', label: 'Show on', options: ['home', 'events', 'both'], default: 'home' }, // home = Home + About pages
      ...common,
    },
  },

  properties: {
    label: 'Property investments',
    group: 'Content',
    list: ['title', 'city', 'status', 'active'],
    fields: {
      title: { type: 'text', label: 'Title', required: true, max: 140 },
      city: { type: 'text', label: 'City', max: 80 },
      kind: { type: 'select', label: 'Type', options: ['residential', 'commercial', 'land', 'mixed-use'], default: 'residential' },
      status: { type: 'select', label: 'Status', options: ['available', 'ongoing', 'completed', 'sold'], default: 'ongoing' },
      description: { type: 'textarea', label: 'Description', max: 1000 },
      image_url: { type: 'media', label: 'Image' },
      ...common,
    },
  },

  stats: {
    label: 'Counters',
    group: 'Content',
    help: 'Animated numbers such as "250+ Projects".',
    list: ['page', 'label', 'value', 'active'],
    fields: {
      page: { type: 'select', label: 'Page', options: PAGES, default: 'home' },
      label: { type: 'text', label: 'Label', required: true, max: 60 },
      value: { type: 'number', label: 'Number', required: true },
      suffix: { type: 'text', label: 'Suffix (e.g. +, MW)', max: 10 },
      ...common,
    },
  },

  testimonials: {
    label: 'Testimonials',
    group: 'Content',
    list: ['page', 'name', 'active'],
    fields: {
      page: { type: 'select', label: 'Page', options: PAGES, default: 'home' },
      name: { type: 'text', label: 'Name', required: true, max: 80 },
      role: { type: 'text', label: 'Role / event', max: 120 },
      quote: { type: 'textarea', label: 'Quote', required: true, max: 800 },
      ...common,
    },
  },

  districts: {
    label: 'Districts served',
    group: 'Content',
    list: ['name', 'active'],
    fields: {
      name: { type: 'text', label: 'District', required: true, max: 60 },
      ...common,
    },
  },
};

// Enquiries are managed separately (not public, not creatable from admin).
export const ENQUIRY_STATUSES = ['new', 'in-progress', 'closed', 'spam'];

export function sqlType(f) {
  if (f.type === 'number' || f.type === 'bool') return 'INTEGER';
  return 'TEXT';
}

// Site-wide settings, edited as one form in the admin.
export const settingsFields = {
  company_name: { type: 'text', label: 'Company name', group: 'Company' },
  tagline: { type: 'text', label: 'Tagline', group: 'Company' },
  footer_about: { type: 'textarea', label: 'Footer about text', group: 'Company' },
  phone: { type: 'text', label: 'Phone', group: 'Contact' },
  phone_alt: { type: 'text', label: 'Alternate phone', group: 'Contact' },
  whatsapp: { type: 'text', label: 'WhatsApp number (with country code, digits only)', group: 'Contact' },
  email: { type: 'text', label: 'Public email', group: 'Contact' },
  address: { type: 'textarea', label: 'Office address', group: 'Contact' },
  office_hours: { type: 'text', label: 'Office hours', group: 'Contact' },
  map_query: { type: 'text', label: 'Google Maps search text for the map', group: 'Contact' },
  events_phone: { type: 'text', label: 'Events phone', group: 'Event Management' },
  events_whatsapp: { type: 'text', label: 'Events WhatsApp (digits only)', group: 'Event Management' },
  events_email: { type: 'text', label: 'Events public email', group: 'Event Management' },
  facebook: { type: 'url', label: 'Facebook URL', group: 'Social' },
  instagram: { type: 'url', label: 'Instagram URL', group: 'Social' },
  youtube: { type: 'url', label: 'YouTube URL', group: 'Social' },
  linkedin: { type: 'url', label: 'LinkedIn URL', group: 'Social' },
  seo_title: { type: 'text', label: 'Browser title', group: 'SEO' },
  seo_description: { type: 'textarea', label: 'Search description', group: 'SEO' },
};
