'use client';

import { useState } from 'react';
import {
  Clock,
  MapPin,
  Navigation,
  Route,
  ChevronDown,
  ChevronUp,
  Car,
  X,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { cn } from '@/lib/utils';
import type { DirectionsResult, DirectionsRoute, DirectionsStep } from '@/hooks/useDirections';
import { getGoogleMapsUrl, getWazeUrl } from '@/hooks/useDirections';

interface DirectionsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  directions: DirectionsResult | null;
  destinationName: string;
  destinationAddress?: string;
  isLoading?: boolean;
  error?: { message: string; messageSw: string } | null;
  language?: 'en' | 'sw';
  userLocation: { lat: number; lng: number } | null;
  onRouteSelect?: (index: number) => void;
  onStartNavigation?: () => void;
}

export function DirectionsPanel({
  isOpen,
  onClose,
  directions,
  destinationName,
  destinationAddress,
  isLoading = false,
  error = null,
  language = 'en',
  userLocation,
  onRouteSelect,
  onStartNavigation,
}: DirectionsPanelProps) {
  const [showAllSteps, setShowAllSteps] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const selectedRoute = directions?.routes[directions.selectedRouteIndex];

  const handleOpenGoogleMaps = () => {
    if (!directions) return;
    const url = getGoogleMapsUrl(userLocation, directions.destination);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenWaze = () => {
    if (!directions) return;
    const url = getWazeUrl(directions.destination);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      initialSnapPoint="half"
      showOverlay={false}
      headerContent={
        <DirectionsPanelHeader
          destinationName={destinationName}
          onClose={onClose}
          t={t}
        />
      }
    >
      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground">
            {t('Calculating route...', 'Inahesabu njia...')}
          </p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <X className="h-6 w-6 text-destructive" />
          </div>
          <p className="font-medium text-destructive mb-2">
            {t('Unable to get directions', 'Haiwezekani kupata maelekezo')}
          </p>
          <p className="text-sm text-muted-foreground max-w-[280px]">
            {language === 'sw' ? error.messageSw : error.message}
          </p>
        </div>
      )}

      {/* Directions Content */}
      {!isLoading && !error && selectedRoute && (
        <div className="space-y-4">
          {/* Duration and Distance */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{selectedRoute.duration.text}</p>
                {selectedRoute.durationInTraffic &&
                  selectedRoute.durationInTraffic.value > selectedRoute.duration.value && (
                  <p className="text-xs text-orange-500">
                    {selectedRoute.durationInTraffic.text} {t('with traffic', 'na msongamano')}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                <Route className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-xl font-semibold">{selectedRoute.distance.text}</p>
                <p className="text-xs text-muted-foreground">
                  {t('via', 'kupitia')} {selectedRoute.summary || t('main road', 'barabara kuu')}
                </p>
              </div>
            </div>
          </div>

          {/* Destination Address */}
          {destinationAddress && (
            <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
              <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div>
                <p className="font-medium">{destinationName}</p>
                <p className="text-sm text-muted-foreground">{destinationAddress}</p>
              </div>
            </div>
          )}

          {/* Route Alternatives */}
          {directions && directions.routes.length > 1 && (
            <RouteAlternatives
              routes={directions.routes}
              selectedIndex={directions.selectedRouteIndex}
              onSelect={onRouteSelect}
              language={language}
            />
          )}

          {/* Turn-by-Turn Directions */}
          <div className="border-t pt-4">
            <button
              onClick={() => setShowAllSteps(!showAllSteps)}
              className="flex items-center justify-between w-full py-2"
            >
              <span className="font-medium">
                {t('Turn-by-turn directions', 'Maelekezo ya hatua kwa hatua')}
              </span>
              {showAllSteps ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </button>

            {showAllSteps && (
              <DirectionStepsList steps={selectedRoute.steps} />
            )}

            {!showAllSteps && selectedRoute.steps.length > 0 && (
              <div className="mt-2 text-sm text-muted-foreground">
                {selectedRoute.steps.length} {t('steps', 'hatua')}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="space-y-3 pt-4 border-t">
            {/* Start Navigation Button */}
            <Button
              size="lg"
              className="w-full gap-2"
              onClick={onStartNavigation || handleOpenGoogleMaps}
            >
              <Navigation className="h-5 w-5" />
              {t('Start Navigation', 'Anza Kuongoza')}
            </Button>

            {/* External App Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={handleOpenGoogleMaps}
                className="gap-2"
              >
                <GoogleMapsIcon />
                Google Maps
              </Button>
              <Button
                variant="outline"
                onClick={handleOpenWaze}
                className="gap-2"
              >
                <WazeIcon />
                Waze
              </Button>
            </div>
          </div>

          {/* Copyright */}
          {selectedRoute.copyrights && (
            <p className="text-xs text-center text-muted-foreground pt-2">
              {selectedRoute.copyrights}
            </p>
          )}
        </div>
      )}
    </BottomSheet>
  );
}

// Header Component
interface DirectionsPanelHeaderProps {
  destinationName: string;
  onClose: () => void;
  t: (en: string, sw: string) => string;
}

function DirectionsPanelHeader({ destinationName, onClose, t }: DirectionsPanelHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <MapPin className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="font-semibold line-clamp-1">{destinationName}</p>
          <p className="text-xs text-muted-foreground">
            {t('Directions', 'Maelekezo')}
          </p>
        </div>
      </div>
      <Button variant="ghost" size="icon" onClick={onClose}>
        <X className="h-5 w-5" />
      </Button>
    </div>
  );
}

// Route Alternatives Component
interface RouteAlternativesProps {
  routes: DirectionsRoute[];
  selectedIndex: number;
  onSelect?: (index: number) => void;
  language: 'en' | 'sw';
}

function RouteAlternatives({
  routes,
  selectedIndex,
  onSelect,
  language,
}: RouteAlternativesProps) {
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-muted-foreground">
        {t('Available routes', 'Njia zinazopatikana')}
      </p>
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {routes.map((route, index) => (
          <button
            key={index}
            onClick={() => onSelect?.(index)}
            className={cn(
              'flex-shrink-0 px-4 py-2 rounded-full border-2 transition-all',
              index === selectedIndex
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-gray-200 bg-white hover:border-gray-300'
            )}
          >
            <div className="flex items-center gap-2">
              <Car className="h-4 w-4" />
              <span className="font-medium">{route.duration.text}</span>
              <span className="text-muted-foreground text-sm">
                ({route.distance.text})
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// Direction Steps List Component
interface DirectionStepsListProps {
  steps: DirectionsStep[];
}

function DirectionStepsList({ steps }: DirectionStepsListProps) {
  return (
    <div className="space-y-1 mt-3">
      {steps.map((step, index) => (
        <DirectionStepItem
          key={index}
          step={step}
          stepNumber={index + 1}
          isLast={index === steps.length - 1}
        />
      ))}
    </div>
  );
}

// Direction Step Item Component
interface DirectionStepItemProps {
  step: DirectionsStep;
  stepNumber: number;
  isLast: boolean;
}

function DirectionStepItem({ step, stepNumber, isLast }: DirectionStepItemProps) {
  return (
    <div className="flex gap-3 py-2">
      {/* Step indicator */}
      <div className="flex flex-col items-center">
        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
          {renderManeuverIcon(step.maneuver, stepNumber)}
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-muted mt-1" />}
      </div>

      {/* Step content */}
      <div className="flex-1 pb-2">
        <p className="text-sm" dangerouslySetInnerHTML={{ __html: step.instruction }} />
        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
          <span>{step.distance}</span>
          <span>-</span>
          <span>{step.duration}</span>
        </div>
      </div>
    </div>
  );
}

// Helper function to render maneuver icon
function renderManeuverIcon(maneuver: string | undefined, fallbackNumber: number): React.ReactNode {
  if (!maneuver) return fallbackNumber;

  const iconClass = "h-4 w-4";

  switch (maneuver) {
    case 'turn-left':
    case 'turn-sharp-left':
      return <TurnLeftIcon className={iconClass} />;
    case 'turn-right':
    case 'turn-sharp-right':
      return <TurnRightIcon className={iconClass} />;
    case 'turn-slight-left':
      return <TurnSlightLeftIcon className={iconClass} />;
    case 'turn-slight-right':
      return <TurnSlightRightIcon className={iconClass} />;
    case 'uturn-left':
      return <UTurnLeftIcon className={iconClass} />;
    case 'uturn-right':
      return <UTurnRightIcon className={iconClass} />;
    case 'keep-left':
      return <KeepLeftIcon className={iconClass} />;
    case 'keep-right':
      return <KeepRightIcon className={iconClass} />;
    case 'merge':
      return <MergeIcon className={iconClass} />;
    case 'roundabout-left':
    case 'roundabout-right':
      return <RoundaboutIcon className={iconClass} />;
    case 'straight':
      return <StraightIcon className={iconClass} />;
    case 'ramp-left':
      return <RampLeftIcon className={iconClass} />;
    case 'ramp-right':
      return <RampRightIcon className={iconClass} />;
    case 'fork-left':
      return <ForkLeftIcon className={iconClass} />;
    case 'fork-right':
      return <ForkRightIcon className={iconClass} />;
    default:
      return fallbackNumber;
  }
}

// SVG Icons for maneuvers
function TurnLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 18L3 12L9 6" />
      <path d="M3 12H15C18.314 12 21 9.314 21 6" />
    </svg>
  );
}

function TurnRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 18L21 12L15 6" />
      <path d="M21 12H9C5.686 12 3 9.314 3 6" />
    </svg>
  );
}

function TurnSlightLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 8L3 4L7 0" />
      <path d="M3 4L15 16V24" />
    </svg>
  );
}

function TurnSlightRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 8L21 4L17 0" />
      <path d="M21 4L9 16V24" />
    </svg>
  );
}

function UTurnLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 18L3 12L9 6" />
      <path d="M3 12H12C15.866 12 19 8.866 19 5C19 1.134 15.866 -2 12 -2" />
    </svg>
  );
}

function UTurnRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M15 18L21 12L15 6" />
      <path d="M21 12H12C8.134 12 5 8.866 5 5C5 1.134 8.134 -2 12 -2" />
    </svg>
  );
}

function KeepLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M8 4L4 8L8 12" />
      <path d="M4 8H12V20" />
    </svg>
  );
}

function KeepRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 4L20 8L16 12" />
      <path d="M20 8H12V20" />
    </svg>
  );
}

function MergeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 4L12 12L6 20" />
      <path d="M18 4L12 12L18 20" />
    </svg>
  );
}

function RoundaboutIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="6" />
      <path d="M12 6V2" />
      <path d="M12 22V18" />
    </svg>
  );
}

function StraightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 4L12 20" />
      <path d="M8 8L12 4L16 8" />
    </svg>
  );
}

function RampLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 12H12V20" />
      <path d="M8 8L4 12L8 16" />
    </svg>
  );
}

function RampRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 12H12V20" />
      <path d="M16 8L20 12L16 16" />
    </svg>
  );
}

function ForkLeftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20V12L6 4" />
      <path d="M12 12L18 4" />
    </svg>
  );
}

function ForkRightIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 20V12L18 4" />
      <path d="M12 12L6 4" />
    </svg>
  );
}

// Brand Icons
function GoogleMapsIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
      />
      <circle fill="#fff" cx="12" cy="9" r="2.5" />
    </svg>
  );
}

function WazeIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path
        fill="#33CCFF"
        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
      />
      <circle fill="#333" cx="9" cy="10" r="1.5" />
      <circle fill="#333" cx="15" cy="10" r="1.5" />
      <path
        fill="#333"
        d="M12 16c-2.33 0-4.32-1.45-5.12-3.5h1.67c.69 1.19 1.97 2 3.45 2s2.76-.81 3.45-2h1.67c-.8 2.05-2.79 3.5-5.12 3.5z"
      />
    </svg>
  );
}

// Compact Directions Button for use in other components
interface GetDirectionsButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  language?: 'en' | 'sw';
  variant?: 'default' | 'outline' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
  className?: string;
}

export function GetDirectionsButton({
  onClick,
  isLoading = false,
  language = 'en',
  variant = 'default',
  size = 'default',
  className,
}: GetDirectionsButtonProps) {
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <Button
      onClick={onClick}
      disabled={isLoading}
      variant={variant}
      size={size}
      className={cn('gap-2', className)}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Navigation className="h-4 w-4" />
      )}
      {t('Get Directions', 'Pata Maelekezo')}
    </Button>
  );
}
