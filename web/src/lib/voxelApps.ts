/**
 * The live Voxel Networks app suite, as published at
 * https://voxelnetworks.in/apps. Only apps that answer on their own
 * voxelnetworks.in subdomain are listed here — no placeholder links.
 */
export interface VoxelApp {
  name: string;
  href: string;
  group: string;
}

export const VOXEL_APPS: VoxelApp[] = [
  { name: 'Voxel Billing', href: 'https://billing.voxelnetworks.in/', group: 'Billing & GST' },
  { name: 'Voxel One', href: 'https://one.voxelnetworks.in/', group: 'Business OS' },
  { name: 'Voxel PDF', href: 'https://pdf.voxelnetworks.in/', group: 'PDF utilities' },
  { name: 'Voxel QR', href: 'https://qr.voxelnetworks.in/', group: 'QR codes' },
  { name: 'Voxel Calc', href: 'https://calc.voxelnetworks.in/', group: 'Calculators' },
  { name: 'Voxel Resume', href: 'https://resume.voxelnetworks.in/', group: 'Resumes & CVs' },
  { name: 'Voxel Type', href: 'https://type.voxelnetworks.in/', group: 'Typing practice' },
  { name: 'LifeOS+', href: 'https://lifeos.voxelnetworks.in/', group: 'Productivity' },
];

export const VOXEL_APPS_URL = 'https://voxelnetworks.in/apps';
export const VOXEL_STUDIO_URL = 'https://voxelnetworks.in/';
