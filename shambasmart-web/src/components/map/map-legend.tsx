'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { FacilityType, FACILITY_TYPE_LABELS } from '@/lib/api/facilities';
import { cn } from '@/lib/utils';

interface FacilityCount {
  type: FacilityType;
  count: number;
}

interface MapLegendProps {
  facilityCounts: FacilityCount[];
  visibleTypes: FacilityType[];
  onToggleType: (type: FacilityType) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  className?: string;
}

export function MapLegend({
  facilityCounts,
  visibleTypes,
  onToggleType,
  onSelectAll,
  onClearAll,
  className,
}: MapLegendProps) {
  const { language } = useSettingsStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const allSelected = visibleTypes.length === facilityCounts.length;
  const noneSelected = visibleTypes.length === 0;

  return (
    <div
      className={cn(
        'absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg border overflow-hidden',
        'w-64 max-h-[calc(100%-2rem)]',
        'md:w-72',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 bg-muted/50 border-b">
        <h3 className="font-semibold text-sm">
          {t('Facility Types', 'Aina za Vituo')}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 md:hidden"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronUp className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Content */}
      <div
        className={cn(
          'transition-all duration-200 overflow-hidden',
          isCollapsed ? 'max-h-0' : 'max-h-[400px]'
        )}
      >
        {/* Select/Clear Buttons */}
        <div className="flex gap-2 p-2 border-b">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-7 text-xs gap-1"
            onClick={onSelectAll}
            disabled={allSelected}
          >
            <Eye className="h-3 w-3" />
            {t('Show All', 'Onyesha Zote')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-7 text-xs gap-1"
            onClick={onClearAll}
            disabled={noneSelected}
          >
            <EyeOff className="h-3 w-3" />
            {t('Hide All', 'Ficha Zote')}
          </Button>
        </div>

        {/* Facility Types List */}
        <div className="overflow-y-auto max-h-[300px] p-2 space-y-1">
          {facilityCounts.map(({ type, count }) => {
            const typeInfo = FACILITY_TYPE_LABELS[type];
            const isVisible = visibleTypes.includes(type);

            return (
              <label
                key={type}
                className={cn(
                  'flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors',
                  'hover:bg-muted/50',
                  isVisible ? 'bg-muted/30' : 'opacity-60'
                )}
              >
                <Checkbox
                  checked={isVisible}
                  onCheckedChange={() => onToggleType(type)}
                  className="data-[state=checked]:bg-primary"
                />
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-sm shrink-0"
                  style={{ backgroundColor: typeInfo.color }}
                >
                  {typeInfo.icon}
                </div>
                <span className="flex-1 text-sm truncate">
                  {language === 'sw' ? typeInfo.sw : typeInfo.en}
                </span>
                <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  {count}
                </span>
              </label>
            );
          })}
        </div>

        {/* Footer Stats */}
        <div className="p-2 border-t bg-muted/30 text-xs text-muted-foreground text-center">
          {t('Showing', 'Inaonyesha')} {visibleTypes.length} {t('of', 'kati ya')}{' '}
          {facilityCounts.length} {t('types', 'aina')}
        </div>
      </div>
    </div>
  );
}
