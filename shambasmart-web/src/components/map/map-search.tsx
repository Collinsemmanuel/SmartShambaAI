'use client';

import { useState } from 'react';
import { Search, Locate, Warehouse, Droplets, Stethoscope, BookOpen, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { FacilityType } from '@/lib/api/facilities';
import { cn } from '@/lib/utils';

interface QuickFilter {
  type: FacilityType;
  label: { en: string; sw: string };
  icon: React.ElementType;
  color: string;
}

const QUICK_FILTERS: QuickFilter[] = [
  { type: 'eco_cooler', label: { en: 'Storage', sw: 'Uhifadhi' }, icon: Warehouse, color: '#22c55e' },
  { type: 'water_project', label: { en: 'Water', sw: 'Maji' }, icon: Droplets, color: '#0ea5e9' },
  { type: 'veterinary_clinic', label: { en: 'Vet', sw: 'Daktari' }, icon: Stethoscope, color: '#ef4444' },
  { type: 'extension_office', label: { en: 'Extension', sw: 'Ugani' }, icon: BookOpen, color: '#f59e0b' },
];

interface MapSearchBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilter: FacilityType | null;
  onFilterSelect: (type: FacilityType | null) => void;
  onFindNearMe: () => void;
  isLocating: boolean;
  hasLocation: boolean;
  className?: string;
}

export function MapSearchBar({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterSelect,
  onFindNearMe,
  isLocating,
  hasLocation,
  className,
}: MapSearchBarProps) {
  const { language } = useSettingsStore();
  const [isFocused, setIsFocused] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <div
      className={cn(
        // Desktop: top-right positioning
        'hidden md:block absolute top-4 right-16 z-10',
        // Container
        'bg-white rounded-lg shadow-lg border overflow-hidden',
        'w-80 lg:w-96',
        className
      )}
    >
      {/* Search Input */}
      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t('Search facilities...', 'Tafuta vituo...')}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              'pl-10 pr-8 h-10 transition-all',
              isFocused && 'ring-2 ring-primary/20'
            )}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Filters */}
      <div className="p-2 border-b">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_FILTERS.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.type;
            return (
              <Badge
                key={filter.type}
                variant={isActive ? 'default' : 'outline'}
                className={cn(
                  'cursor-pointer gap-1 px-2.5 py-1 text-xs transition-all',
                  isActive && 'shadow-sm'
                )}
                style={
                  isActive
                    ? { backgroundColor: filter.color, borderColor: filter.color }
                    : {}
                }
                onClick={() => onFilterSelect(isActive ? null : filter.type)}
              >
                <Icon className="h-3 w-3" />
                {filter.label[language]}
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Find Near Me Button */}
      <div className="p-2">
        <Button
          className="w-full gap-2 bg-primary hover:bg-primary/90"
          onClick={onFindNearMe}
          disabled={isLocating}
        >
          <Locate className={cn('h-4 w-4', isLocating && 'animate-pulse')} />
          {isLocating
            ? t('Locating...', 'Inatafuta...')
            : hasLocation
            ? t('Update Location', 'Sasisha Mahali')
            : t('Find Near Me', 'Tafuta Karibu Nami')}
        </Button>
      </div>
    </div>
  );
}

// Mobile version - positioned at bottom
export function MapSearchBarMobile({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterSelect,
  onFindNearMe,
  isLocating,
  hasLocation,
  className,
}: MapSearchBarProps) {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <div
      className={cn(
        'md:hidden fixed bottom-20 left-0 right-0 z-10 px-4',
        className
      )}
    >
      <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
        {/* Search + Find Near Me Row */}
        <div className="flex gap-2 p-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('Search...', 'Tafuta...')}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-9 text-sm"
            />
          </div>
          <Button
            size="sm"
            className="shrink-0 gap-1 h-9"
            onClick={onFindNearMe}
            disabled={isLocating}
          >
            <Locate className={cn('h-4 w-4', isLocating && 'animate-pulse')} />
            {hasLocation ? t('Update', 'Sasisha') : t('Near Me', 'Karibu')}
          </Button>
        </div>

        {/* Quick Filters Row */}
        <div className="flex gap-1.5 p-2 pt-0 overflow-x-auto scrollbar-hide">
          {QUICK_FILTERS.map((filter) => {
            const Icon = filter.icon;
            const isActive = activeFilter === filter.type;
            return (
              <Badge
                key={filter.type}
                variant={isActive ? 'default' : 'outline'}
                className={cn(
                  'cursor-pointer gap-1 px-2 py-1 text-xs shrink-0',
                  isActive && 'shadow-sm'
                )}
                style={
                  isActive
                    ? { backgroundColor: filter.color, borderColor: filter.color }
                    : {}
                }
                onClick={() => onFilterSelect(isActive ? null : filter.type)}
              >
                <Icon className="h-3 w-3" />
                {filter.label[language]}
              </Badge>
            );
          })}
        </div>
      </div>
    </div>
  );
}
