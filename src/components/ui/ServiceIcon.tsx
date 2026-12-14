import {
  Crown,
  Gem,
  Heart,
  Scissors,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const icons: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  crown: Crown,
  scissors: Scissors,
  heart: Heart,
  gem: Gem,
};

type ServiceIconProps = {
  name: string;
  className?: string;
};

export function ServiceIcon({ name, className }: ServiceIconProps) {
  const Icon = icons[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.4} aria-hidden="true" />;
}
