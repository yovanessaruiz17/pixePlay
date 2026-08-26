import React from 'react';
import {
  Gamepad2,
  Layers,
  Grid,
  Brain,
  ShieldAlert,
  CircleDot,
  Crown,
  Boxes,
  Hand,
  Rocket,
  Flame,
  FlameKindling,
  Sparkles,
  Trophy,
  Zap,
  Award,
  Moon,
  Sun,
  Heart,
  Star,
  Medal,
  WifiOff,
  LucideProps,
} from 'lucide-react';

interface GameIconProps extends LucideProps {
  name: string;
}

export const GameIcon: React.FC<GameIconProps> = ({ name, ...props }) => {
  switch (name) {
    case 'Gamepad2':
      return <Gamepad2 {...props} />;
    case 'Layers':
      return <Layers {...props} />;
    case 'Grid':
      return <Grid {...props} />;
    case 'Brain':
      return <Brain {...props} />;
    case 'ShieldAlert':
      return <ShieldAlert {...props} />;
    case 'CircleDot':
      return <CircleDot {...props} />;
    case 'Crown':
      return <Crown {...props} />;
    case 'Boxes':
      return <Boxes {...props} />;
    case 'Hand':
      return <Hand {...props} />;
    case 'Rocket':
      return <Rocket {...props} />;
    case 'Flame':
      return <Flame {...props} />;
    case 'FlameKindling':
      return <FlameKindling {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'Trophy':
      return <Trophy {...props} />;
    case 'Zap':
      return <Zap {...props} />;
    case 'Award':
      return <Award {...props} />;
    case 'Moon':
      return <Moon {...props} />;
    case 'Sun':
      return <Sun {...props} />;
    case 'Heart':
      return <Heart {...props} />;
    case 'Star':
      return <Star {...props} />;
    case 'Medal':
      return <Medal {...props} />;
    case 'WifiOff':
      return <WifiOff {...props} />;
    default:
      return <Gamepad2 {...props} />;
  }
};
