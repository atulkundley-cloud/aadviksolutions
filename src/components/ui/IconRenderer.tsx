import React from 'react';
import {
  MessageSquare,
  Palette,
  Share2,
  Layers,
  TrendingUp,
  Code,
  Calendar,
  Megaphone,
  Printer,
  Shield,
  Target,
  Zap,
  Globe,
  Award,
  LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  MessageSquare,
  Palette,
  Share2,
  Layers,
  TrendingUp,
  Code,
  Calendar,
  Megaphone,
  Printer,
  Shield,
  Target,
  Zap,
  Globe,
  Award,
};

interface IconRendererProps {
  name: string;
  className?: string;
  size?: number;
}

export const IconRenderer: React.FC<IconRendererProps> = ({ name, className = 'w-6 h-6', size }) => {
  const IconComponent = ICON_MAP[name] || Layers;

  return <IconComponent className={className} size={size} />;
};
