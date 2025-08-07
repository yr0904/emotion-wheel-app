import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { NavigationLayerInfo } from '@/types';

interface BreadcrumbsProps {
  path: NavigationLayerInfo[];
  onNavigate: (index: number) => void; // -1 for root, otherwise index in path
}

export function Breadcrumbs({ path, onNavigate }: BreadcrumbsProps) {
  const { t } = useTranslation();

  const fullPath: NavigationLayerInfo[] = [
    { id: 'root', name: t('appName'), type: 'root' },
    ...path,
  ];

  return (
    <nav className="flex items-center space-x-1 text-sm text-muted-foreground mb-4 px-4 pt-2 container mx-auto">
      {fullPath.map((item, index) => (
        <React.Fragment key={item.id}>
          {index > 0 && <ChevronRight className="h-4 w-4 flex-shrink-0" />}
          <Button
            variant="link"
            className={`p-0 h-auto font-normal text-sm whitespace-nowrap ${index === fullPath.length - 1 ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground/80'}`}
            onClick={() => onNavigate(index -1)} 
            disabled={index === fullPath.length - 1}
          >
            {index === 0 && item.type === 'root' && <Home className="h-4 w-4 mr-1 inline-block relative -top-px" />}
            {item.name}
          </Button>
        </React.Fragment>
      ))}
    </nav>
  );
}
