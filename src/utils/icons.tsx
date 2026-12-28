import {
  BookOpen,
  Briefcase,
  Building2,
  FileText,
  Gavel,
  Handshake,
  Home,
  MessageSquare,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  MessageSquare,
  Gavel,
  Scale,
  Users,
  Home,
  Briefcase,
  Handshake,
  BookOpen,
  ShieldCheck,
  FileText,
  Building2,
};

export const AVAILABLE_SERVICE_ICONS = Object.keys(ICON_MAP);

export function getServiceIcon(iconName: string): LucideIcon {
  return ICON_MAP[iconName] || Scale;
}
