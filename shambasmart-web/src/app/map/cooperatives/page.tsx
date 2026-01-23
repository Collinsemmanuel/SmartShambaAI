'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowLeft,
  Users,
  Phone,
  Mail,
  MapPin,
  Wheat,
  Building,
  Check,
  Loader2,
  MessageCircle,
  UserPlus,
  Filter,
  Search,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { facilitiesApi, Cooperative, Ward } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { toast } from 'sonner';

// Common commodity options for filtering
const COMMON_COMMODITIES = [
  { value: 'maize', en: 'Maize', sw: 'Mahindi' },
  { value: 'beans', en: 'Beans', sw: 'Maharagwe' },
  { value: 'wheat', en: 'Wheat', sw: 'Ngano' },
  { value: 'potatoes', en: 'Potatoes', sw: 'Viazi' },
  { value: 'dairy', en: 'Dairy', sw: 'Maziwa' },
  { value: 'vegetables', en: 'Vegetables', sw: 'Mboga' },
  { value: 'fruits', en: 'Fruits', sw: 'Matunda' },
  { value: 'poultry', en: 'Poultry', sw: 'Kuku' },
  { value: 'livestock', en: 'Livestock', sw: 'Mifugo' },
];

// Cooperative card skeleton for loading state
function CooperativeCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-6 w-20" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  );
}

// Single cooperative card component
interface CooperativeCardProps {
  cooperative: Cooperative;
  language: 'en' | 'sw';
  isAuthenticated: boolean;
  onJoin: (id: string) => void;
  isJoining: boolean;
}

function CooperativeCard({
  cooperative,
  language,
  isAuthenticated,
  onJoin,
  isJoining
}: CooperativeCardProps) {
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const formatPhoneLink = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return `tel:+${cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.slice(1) : cleaned}`}`;
  };

  const formatWhatsAppLink = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const number = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.slice(1) : cleaned}`;
    return `https://wa.me/${number}`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg leading-tight">
              {cooperative.name}
            </CardTitle>
            {cooperative.registration_number && (
              <CardDescription className="mt-1 text-xs">
                {t('Reg:', 'Usajili:')} {cooperative.registration_number}
              </CardDescription>
            )}
          </div>
          {cooperative.flocca_partner && (
            <Badge variant="default" className="bg-green-600 shrink-0">
              <Check className="h-3 w-3 mr-1" />
              FLLoCA
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Location */}
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {cooperative.ward && `${cooperative.ward}, `}
            {cooperative.sub_county && `${cooperative.sub_county}, `}
            {cooperative.county}
          </span>
        </div>

        {/* Member Count */}
        <div className="flex items-start gap-2 text-sm">
          <Users className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
          <div>
            <span className="font-medium">{cooperative.member_count}</span>
            <span className="text-muted-foreground"> {t('members', 'wanachama')}</span>
            {(cooperative.male_members > 0 || cooperative.female_members > 0 || cooperative.youth_members > 0) && (
              <div className="text-xs text-muted-foreground mt-0.5">
                {cooperative.male_members > 0 && (
                  <span className="mr-2">{t('Male:', 'Wanaume:')} {cooperative.male_members}</span>
                )}
                {cooperative.female_members > 0 && (
                  <span className="mr-2">{t('Female:', 'Wanawake:')} {cooperative.female_members}</span>
                )}
                {cooperative.youth_members > 0 && (
                  <span>{t('Youth:', 'Vijana:')} {cooperative.youth_members}</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Primary Commodities */}
        {cooperative.primary_commodity && cooperative.primary_commodity.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wheat className="h-4 w-4 shrink-0" />
              <span>{t('Commodities', 'Bidhaa')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pl-6">
              {cooperative.primary_commodity.map((commodity, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {commodity}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Activities */}
        {cooperative.activities && cooperative.activities.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Building className="h-4 w-4 shrink-0" />
              <span>{t('Activities', 'Shughuli')}</span>
            </div>
            <ul className="text-sm pl-6 space-y-0.5">
              {cooperative.activities.slice(0, 3).map((activity, index) => (
                <li key={index} className="text-muted-foreground">
                  {activity}
                </li>
              ))}
              {cooperative.activities.length > 3 && (
                <li className="text-xs text-muted-foreground italic">
                  +{cooperative.activities.length - 3} {t('more', 'zaidi')}
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Contact Information */}
        <div className="pt-2 border-t space-y-2">
          {/* Phone & WhatsApp */}
          <div className="flex flex-wrap gap-2">
            {cooperative.phone && (
              <a
                href={formatPhoneLink(cooperative.phone)}
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                {cooperative.phone}
              </a>
            )}
            {cooperative.whatsapp && (
              <a
                href={formatWhatsAppLink(cooperative.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-green-600 hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp
              </a>
            )}
          </div>

          {/* Email */}
          {cooperative.email && (
            <a
              href={`mailto:${cooperative.email}`}
              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {cooperative.email}
            </a>
          )}

          {/* Chairperson */}
          {cooperative.chairperson_name && (
            <div className="text-sm">
              <span className="text-muted-foreground">{t('Chair:', 'Mwenyekiti:')}</span>{' '}
              <span className="font-medium">{cooperative.chairperson_name}</span>
              {cooperative.chairperson_phone && (
                <a
                  href={formatPhoneLink(cooperative.chairperson_phone)}
                  className="ml-2 text-primary hover:underline"
                >
                  {cooperative.chairperson_phone}
                </a>
              )}
            </div>
          )}
        </div>

        {/* Join Button */}
        {isAuthenticated ? (
          <Button
            className="w-full mt-2"
            onClick={() => onJoin(cooperative.id)}
            disabled={isJoining}
          >
            {isJoining ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('Joining...', 'Inajiandikisha...')}
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                {t('Join Cooperative', 'Jiunge na Kikundi')}
              </>
            )}
          </Button>
        ) : (
          <Button
            className="w-full mt-2"
            variant="outline"
            asChild
          >
            <Link href="/login">
              <UserPlus className="h-4 w-4 mr-2" />
              {t('Login to Join', 'Ingia ili Ujiunge')}
            </Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function CooperativesPage() {
  const { language } = useSettingsStore();
  const { isAuthenticated, token } = useAuthStore();
  const queryClient = useQueryClient();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Filter state
  const [selectedWard, setSelectedWard] = useState<string>('');
  const [selectedCommodity, setSelectedCommodity] = useState<string>('');
  const [floccaOnly, setFloccaOnly] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  // Fetch wards for filter
  const { data: wardsData, isLoading: isLoadingWards } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const response = await facilitiesApi.getWards();
      return response.data;
    },
  });

  const wards: Ward[] = wardsData || [];

  // Fetch cooperatives with filters
  const {
    data: cooperativesData,
    isLoading: isLoadingCooperatives,
    error,
    refetch
  } = useQuery({
    queryKey: ['cooperatives', selectedWard, selectedCommodity, floccaOnly],
    queryFn: async () => {
      const params: { ward?: string; commodity?: string; flocca_partner?: boolean } = {};
      if (selectedWard) params.ward = selectedWard;
      if (selectedCommodity) params.commodity = selectedCommodity;
      if (floccaOnly) params.flocca_partner = true;

      const response = await facilitiesApi.getCooperatives(params);
      return response.data;
    },
  });

  const cooperatives: Cooperative[] = cooperativesData || [];

  // Join cooperative mutation
  const joinMutation = useMutation({
    mutationFn: async (cooperativeId: string) => {
      if (!token) throw new Error('Not authenticated');
      return facilitiesApi.joinCooperative(cooperativeId, 'member', token);
    },
    onMutate: (cooperativeId) => {
      setJoiningId(cooperativeId);
    },
    onSuccess: () => {
      toast.success(
        t('Successfully joined the cooperative!', 'Umefanikiwa kujiandikisha kwenye kikundi!')
      );
      queryClient.invalidateQueries({ queryKey: ['cooperatives'] });
      queryClient.invalidateQueries({ queryKey: ['user-cooperatives'] });
    },
    onError: (error: Error) => {
      toast.error(
        error.message || t('Failed to join cooperative', 'Imeshindwa kujiandikisha')
      );
    },
    onSettled: () => {
      setJoiningId(null);
    },
  });

  const handleJoin = (cooperativeId: string) => {
    joinMutation.mutate(cooperativeId);
  };

  const clearFilters = () => {
    setSelectedWard('');
    setSelectedCommodity('');
    setFloccaOnly(false);
  };

  const hasActiveFilters = selectedWard || selectedCommodity || floccaOnly;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background border-b">
        <div className="container px-4 py-4">
          {/* Title Row */}
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/map">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-xl font-bold">
                {t('Agricultural Cooperatives', 'Vikundi vya Wakulima')}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t(
                  'Find and join farmer cooperatives in Nakuru',
                  'Tafuta na ujiunge na vikundi vya wakulima Nakuru'
                )}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {t('Filter Cooperatives', 'Chuja Vikundi')}
              </span>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-7 text-xs"
                >
                  <X className="h-3 w-3 mr-1" />
                  {t('Clear', 'Futa')}
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Ward Selector */}
              <Select
                value={selectedWard || 'all'}
                onValueChange={(value) => setSelectedWard(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={t('Select Ward', 'Chagua Wadi')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t('All Wards', 'Wadi Zote')}
                  </SelectItem>
                  {isLoadingWards ? (
                    <SelectItem value="loading" disabled>
                      {t('Loading...', 'Inapakia...')}
                    </SelectItem>
                  ) : (
                    wards.map((ward) => (
                      <SelectItem key={ward.id} value={ward.name}>
                        {ward.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {/* Commodity Selector */}
              <Select
                value={selectedCommodity || 'all'}
                onValueChange={(value) => setSelectedCommodity(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={t('Select Commodity', 'Chagua Bidhaa')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t('All Commodities', 'Bidhaa Zote')}
                  </SelectItem>
                  {COMMON_COMMODITIES.map((commodity) => (
                    <SelectItem key={commodity.value} value={commodity.value}>
                      {language === 'sw' ? commodity.sw : commodity.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* FLLoCA Toggle */}
              <div className="flex items-center gap-2 px-3 py-2 border rounded-md bg-background">
                <Checkbox
                  id="flocca-filter"
                  checked={floccaOnly}
                  onCheckedChange={(checked) => setFloccaOnly(checked === true)}
                />
                <label
                  htmlFor="flocca-filter"
                  className="text-sm cursor-pointer select-none"
                >
                  {t('FLLoCA Partners Only', 'Washirika wa FLLoCA Tu')}
                </label>
              </div>

              {/* Results Count */}
              <div className="flex items-center px-3 py-2 text-sm text-muted-foreground">
                {isLoadingCooperatives ? (
                  <Skeleton className="h-4 w-24" />
                ) : (
                  <span>
                    {cooperatives.length} {t('cooperatives found', 'vikundi vimepatikana')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container px-4 py-6">
        {/* Loading State */}
        {isLoadingCooperatives && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <CooperativeCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoadingCooperatives && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-full bg-red-100 p-4 mb-4">
              <X className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('Failed to Load Cooperatives', 'Imeshindwa Kupakia Vikundi')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              {t(
                'There was an error loading the cooperatives. Please try again.',
                'Kumetokea hitilafu wakati wa kupakia vikundi. Tafadhali jaribu tena.'
              )}
            </p>
            <Button onClick={() => refetch()}>
              {t('Try Again', 'Jaribu Tena')}
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoadingCooperatives && !error && cooperatives.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('No Cooperatives Found', 'Hakuna Vikundi Vilivyopatikana')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              {hasActiveFilters
                ? t(
                    'No cooperatives match your current filters. Try adjusting your search criteria.',
                    'Hakuna vikundi vinavyolingana na vigezo vyako. Jaribu kubadilisha vigezo vya utafutaji.'
                  )
                : t(
                    'There are no cooperatives available at the moment.',
                    'Hakuna vikundi vinavyopatikana kwa sasa.'
                  )}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                {t('Clear Filters', 'Futa Vigezo')}
              </Button>
            )}
          </div>
        )}

        {/* Cooperatives Grid */}
        {!isLoadingCooperatives && !error && cooperatives.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cooperatives.map((cooperative) => (
              <CooperativeCard
                key={cooperative.id}
                cooperative={cooperative}
                language={language}
                isAuthenticated={isAuthenticated}
                onJoin={handleJoin}
                isJoining={joiningId === cooperative.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
