import { site } from '../data/site';

export interface EnquiryLink {
  label: string;
  href: string;
}

/** Returns only the channels the brand has configured; empty means demo mode. */
export function enquiryLinks(subject: string, message: string): EnquiryLink[] {
  const { email, whatsapp } = site.contact;
  const links: EnquiryLink[] = [];
  if (whatsapp) {
    links.push({ label: 'Send via WhatsApp', href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}` });
  }
  if (email) {
    links.push({
      label: 'Send via Email',
      href: `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`,
    });
  }
  return links;
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** Accepts spaces, dashes and brackets; needs 10 to 15 digits. */
export const isPhone = (value: string) => {
  if (!/^\+?[\d\s()-]+$/.test(value.trim())) return false;
  const digits = value.replace(/\D/g, '').length;
  return digits >= 10 && digits <= 15;
};
