import type { ContactEntry } from './types.js';

export const ESCALATION_CONTACTS: ContactEntry[] = [
  {
    id: 'emergency-112',
    name: 'Emergency Helpline',
    role: 'Medical, poisoning & chemical exposure emergencies',
    phone: '112',
    hours: '24x7',
    note: 'Call immediately for pesticide poisoning, exposure, fire, or unconsciousness.',
  },
  {
    id: 'kcc',
    name: 'Kisan Call Centre (KCC)',
    role: 'Toll-free agricultural advisory helpline',
    phone: '1800-180-1551',
    hours: '06:00–22:00 IST daily',
    note: 'Free voice advisory across India in local languages.',
  },
  {
    id: 'farmers-portal',
    name: "Farmers' Portal",
    role: 'Government of India agricultural portal',
    url: 'https://farmer.gov.in',
    hours: 'Online portal',
    note: 'Crop advisories, input dealers, and state agriculture links.',
  },
  {
    id: 'icar',
    name: 'ICAR',
    role: 'Indian Council of Agricultural Research',
    url: 'https://icar.org.in',
    hours: 'Online portal',
    note: 'Research institutes, crop protection bulletins, and regional centres.',
  },
  {
    id: 'kvk-local',
    name: 'Nearest Krishi Vigyan Kendra / District Agriculture Office',
    role: 'In-person sample inspection & local product guidance',
    hours: 'Local office hours',
    note: 'Bring fresh plant specimens for lab diagnosis and approved dose advice.',
  },
];

export const ADVISORY_DESK_HOURS = '06:00–22:00 IST daily (Kisan Call Centre · 1800-180-1551)';

export const PERSISTENT_SAFETY_NOTICE =
  'Leafwise offers general integrated pest management guidance only—not a confirmed lab diagnosis or chemical dosage prescription. Consult your local Krishi Vigyan Kendra or district agriculture office before applying any crop protection product.';
