import React from 'react';
import { 
  Code2, 
  Atom, 
  Calculator, 
  Globe2, 
  Sparkles, 
  BookOpen, 
  Terminal, 
  Lightbulb, 
  BrainCircuit, 
  FileText 
} from 'lucide-react';

interface CategoryIconProps {
  iconName: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ iconName, className = 'w-5 h-5' }) => {
  switch (iconName.toLowerCase()) {
    case 'code2':
    case 'code':
      return <Code2 className={className} />;
    case 'atom':
    case 'science':
      return <Atom className={className} />;
    case 'calculator':
    case 'math':
      return <Calculator className={className} />;
    case 'globe2':
    case 'globe':
    case 'history':
      return <Globe2 className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'braincircuit':
      return <BrainCircuit className={className} />;
    case 'lightbulb':
      return <Lightbulb className={className} />;
    case 'bookopen':
      return <BookOpen className={className} />;
    case 'sparkles':
    default:
      return <Sparkles className={className} />;
  }
};
