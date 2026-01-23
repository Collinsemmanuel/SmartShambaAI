'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Users,
  Wallet,
  TrendingUp,
  Droplets,
  Leaf,
  Building,
  Fish,
  Filter,
  Search,
  X,
  ExternalLink,
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { facilitiesApi, FloccaProject, Ward } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';

// =============================================================================
// CONSTANTS
// =============================================================================

const SECTOR_ICONS: Record<string, React.ReactNode> = {
  agriculture: <Leaf className="h-4 w-4" />,
  water: <Droplets className="h-4 w-4" />,
  livestock: <span className="text-sm">🐄</span>,
  fisheries: <Fish className="h-4 w-4" />,
  environment: <Leaf className="h-4 w-4" />,
  infrastructure: <Building className="h-4 w-4" />,
};

const SECTORS = [
  { value: 'agriculture', en: 'Agriculture', sw: 'Kilimo' },
  { value: 'water', en: 'Water', sw: 'Maji' },
  { value: 'environment', en: 'Environment', sw: 'Mazingira' },
  { value: 'livestock', en: 'Livestock', sw: 'Mifugo' },
  { value: 'fisheries', en: 'Fisheries', sw: 'Uvuvi' },
  { value: 'infrastructure', en: 'Infrastructure', sw: 'Miundombinu' },
];

const STATUSES = [
  { value: 'planned', en: 'Planned', sw: 'Imepangwa', color: 'bg-gray-500' },
  { value: 'procurement', en: 'Procurement', sw: 'Ununuzi', color: 'bg-orange-500' },
  { value: 'implementation', en: 'Implementation', sw: 'Utekelezaji', color: 'bg-yellow-500' },
  { value: 'completed', en: 'Completed', sw: 'Imekamilika', color: 'bg-green-500' },
  { value: 'operational', en: 'Operational', sw: 'Inafanya Kazi', color: 'bg-blue-500' },
];

// =============================================================================
// UTILITIES
// =============================================================================

const formatKES = (amount: number) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0
  }).format(amount);

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-KE', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const getStatusBadgeClass = (status: string): string => {
  const statusConfig = STATUSES.find(s => s.value === status.toLowerCase());
  return statusConfig?.color || 'bg-gray-500';
};

const getStatusLabel = (status: string, language: 'en' | 'sw'): string => {
  const statusConfig = STATUSES.find(s => s.value === status.toLowerCase());
  if (!statusConfig) return status;
  return language === 'sw' ? statusConfig.sw : statusConfig.en;
};

const getSectorLabel = (sector: string, language: 'en' | 'sw'): string => {
  const sectorConfig = SECTORS.find(s => s.value === sector.toLowerCase());
  if (!sectorConfig) return sector;
  return language === 'sw' ? sectorConfig.sw : sectorConfig.en;
};

// =============================================================================
// SKELETON COMPONENT
// =============================================================================

function ProjectCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-2 w-full" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
        <Skeleton className="h-10 w-full" />
      </CardContent>
    </Card>
  );
}

// =============================================================================
// STATS CARD COMPONENT
// =============================================================================

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sublabel?: string;
}

function StatsCard({ icon, label, value, sublabel }: StatsCardProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-primary/10 p-2.5">
            {icon}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-xl font-bold">{value}</p>
            {sublabel && (
              <p className="text-xs text-muted-foreground">{sublabel}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// PROJECT CARD COMPONENT
// =============================================================================

interface ProjectCardProps {
  project: FloccaProject;
  language: 'en' | 'sw';
}

function ProjectCard({ project, language }: ProjectCardProps) {
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const totalBeneficiaries = (project.target_beneficiaries_direct || 0) +
    (project.target_beneficiaries_indirect || 0);

  const disbursementPercentage = project.budget_kes
    ? Math.round((project.disbursed_kes / project.budget_kes) * 100)
    : 0;

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg leading-tight">
              {project.name}
            </CardTitle>
            <CardDescription className="mt-1 text-xs font-mono">
              {project.project_code}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5 shrink-0">
            {/* Sector Badge */}
            <Badge variant="secondary" className="flex items-center gap-1">
              {SECTOR_ICONS[project.sector.toLowerCase()] || <Building className="h-4 w-4" />}
              <span>{getSectorLabel(project.sector, language)}</span>
            </Badge>
            {/* Status Badge */}
            <Badge className={`${getStatusBadgeClass(project.status)} text-white`}>
              {getStatusLabel(project.status, language)}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Location */}
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {project.location_name && `${project.location_name}, `}
            {project.ward}
            {project.sub_county && `, ${project.sub_county}`}
          </span>
        </div>

        {/* Description */}
        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {project.description}
          </p>
        )}

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4" />
              {t('Progress', 'Maendeleo')}
            </span>
            <span className="font-medium">{project.progress_percentage}%</span>
          </div>
          <Progress value={project.progress_percentage} className="h-2" />
        </div>

        {/* Budget Info */}
        {project.budget_kes && (
          <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <Wallet className="h-4 w-4" />
                {t('Budget', 'Bajeti')}
              </span>
              <span className="font-medium">{formatKES(project.budget_kes)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t('Disbursed', 'Imesambazwa')}
              </span>
              <span className="font-medium text-green-600">
                {formatKES(project.disbursed_kes)} ({disbursementPercentage}%)
              </span>
            </div>
          </div>
        )}

        {/* Beneficiaries */}
        {totalBeneficiaries > 0 && (
          <div className="flex items-start gap-2 text-sm">
            <Users className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
            <div>
              <span className="font-medium">{totalBeneficiaries.toLocaleString()}</span>
              <span className="text-muted-foreground"> {t('beneficiaries', 'wanufaika')}</span>
              <div className="text-xs text-muted-foreground mt-0.5">
                {project.target_beneficiaries_direct && (
                  <span className="mr-2">
                    {t('Direct:', 'Moja kwa moja:')} {project.target_beneficiaries_direct.toLocaleString()}
                  </span>
                )}
                {project.target_beneficiaries_indirect && (
                  <span>
                    {t('Indirect:', 'Kwa njia nyingine:')} {project.target_beneficiaries_indirect.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Timeline */}
        {(project.start_date || project.end_date) && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>
              {project.start_date && formatDate(project.start_date)}
              {project.start_date && project.end_date && ' - '}
              {project.end_date && formatDate(project.end_date)}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-2 border-t flex flex-wrap gap-2">
          {/* View on Map Button */}
          {project.gps_latitude && project.gps_longitude && (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="flex-1"
            >
              <Link href={`/map?lat=${project.gps_latitude}&lng=${project.gps_longitude}`}>
                <MapPin className="h-4 w-4 mr-1.5" />
                {t('View on Map', 'Tazama Kwenye Ramani')}
              </Link>
            </Button>
          )}

          {/* View Facility Button */}
          {project.facility_id && (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="flex-1"
            >
              <Link href={`/map/facilities/${project.facility_id}`}>
                <ExternalLink className="h-4 w-4 mr-1.5" />
                {t('View Facility', 'Tazama Kituo')}
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// MAIN PAGE COMPONENT
// =============================================================================

export default function FloccaProjectsPage() {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Filter state
  const [selectedSector, setSelectedSector] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [wardSearch, setWardSearch] = useState<string>('');

  // Fetch wards for search suggestions
  const { data: wardsData } = useQuery({
    queryKey: ['wards'],
    queryFn: async () => {
      const response = await facilitiesApi.getWards();
      return response.data;
    },
  });

  const wards: Ward[] = wardsData || [];

  // Fetch FLLoCA projects with filters
  const {
    data: projectsData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['flocca-projects', selectedSector, selectedStatus, wardSearch],
    queryFn: async () => {
      const params: { sector?: string; status?: string; ward?: string } = {};
      if (selectedSector) params.sector = selectedSector;
      if (selectedStatus) params.status = selectedStatus;
      if (wardSearch) params.ward = wardSearch;

      const response = await facilitiesApi.getFloccaProjects(params);
      return response.data;
    },
  });

  const projects: FloccaProject[] = projectsData || [];

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    if (!projects.length) {
      return {
        totalProjects: 0,
        totalBudget: 0,
        totalBeneficiaries: 0,
        completedProjects: 0
      };
    }

    return projects.reduce(
      (acc, project) => ({
        totalProjects: acc.totalProjects + 1,
        totalBudget: acc.totalBudget + (project.budget_kes || 0),
        totalBeneficiaries: acc.totalBeneficiaries +
          (project.target_beneficiaries_direct || 0) +
          (project.target_beneficiaries_indirect || 0),
        completedProjects: acc.completedProjects +
          (project.status.toLowerCase() === 'completed' || project.status.toLowerCase() === 'operational' ? 1 : 0)
      }),
      {
        totalProjects: 0,
        totalBudget: 0,
        totalBeneficiaries: 0,
        completedProjects: 0
      }
    );
  }, [projects]);

  // Filter ward options based on search
  const filteredWards = useMemo(() => {
    if (!wardSearch) return wards;
    const searchLower = wardSearch.toLowerCase();
    return wards.filter(ward =>
      ward.name.toLowerCase().includes(searchLower)
    );
  }, [wards, wardSearch]);

  const clearFilters = () => {
    setSelectedSector('');
    setSelectedStatus('');
    setWardSearch('');
  };

  const hasActiveFilters = selectedSector || selectedStatus || wardSearch;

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
                {t('FLLoCA Projects', 'Miradi ya FLLoCA')}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t(
                  'FLLoCA-funded agricultural projects in Nakuru County',
                  'Miradi ya kilimo inayofadhiliwa na FLLoCA katika Kaunti ya Nakuru'
                )}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {t('Filter Projects', 'Chuja Miradi')}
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
              {/* Sector Filter */}
              <Select
                value={selectedSector || 'all'}
                onValueChange={(value) => setSelectedSector(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={t('Select Sector', 'Chagua Sekta')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t('All Sectors', 'Sekta Zote')}
                  </SelectItem>
                  {SECTORS.map((sector) => (
                    <SelectItem key={sector.value} value={sector.value}>
                      <span className="flex items-center gap-2">
                        {SECTOR_ICONS[sector.value]}
                        {language === 'sw' ? sector.sw : sector.en}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status Filter */}
              <Select
                value={selectedStatus || 'all'}
                onValueChange={(value) => setSelectedStatus(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={t('Select Status', 'Chagua Hali')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t('All Statuses', 'Hali Zote')}
                  </SelectItem>
                  {STATUSES.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      <span className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${status.color}`} />
                        {language === 'sw' ? status.sw : status.en}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Ward Search/Filter */}
              <Select
                value={wardSearch || 'all'}
                onValueChange={(value) => setWardSearch(value === 'all' ? '' : value)}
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
                  {filteredWards.map((ward) => (
                    <SelectItem key={ward.id} value={ward.name}>
                      {ward.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Results Count */}
              <div className="flex items-center px-3 py-2 text-sm text-muted-foreground">
                {isLoading ? (
                  <Skeleton className="h-4 w-24" />
                ) : (
                  <span>
                    {projects.length} {t('projects found', 'miradi imepatikana')}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container px-4 py-6 space-y-6">
        {/* Summary Stats */}
        {!isLoading && !error && projects.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              icon={<TrendingUp className="h-5 w-5 text-primary" />}
              label={t('Total Projects', 'Jumla ya Miradi')}
              value={summaryStats.totalProjects}
            />
            <StatsCard
              icon={<Wallet className="h-5 w-5 text-primary" />}
              label={t('Total Budget', 'Jumla ya Bajeti')}
              value={formatKES(summaryStats.totalBudget)}
            />
            <StatsCard
              icon={<Users className="h-5 w-5 text-primary" />}
              label={t('Beneficiaries', 'Wanufaika')}
              value={summaryStats.totalBeneficiaries.toLocaleString()}
            />
            <StatsCard
              icon={<Clock className="h-5 w-5 text-primary" />}
              label={t('Completed', 'Imekamilika')}
              value={summaryStats.completedProjects}
              sublabel={`${Math.round((summaryStats.completedProjects / summaryStats.totalProjects) * 100)}% ${t('of total', 'ya jumla')}`}
            />
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <ProjectCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-full bg-red-100 p-4 mb-4">
              <X className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('Failed to Load Projects', 'Imeshindwa Kupakia Miradi')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              {t(
                'There was an error loading the projects. Please try again.',
                'Kumetokea hitilafu wakati wa kupakia miradi. Tafadhali jaribu tena.'
              )}
            </p>
            <Button onClick={() => refetch()}>
              {t('Try Again', 'Jaribu Tena')}
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && projects.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('No Projects Found', 'Hakuna Miradi Iliyopatikana')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              {hasActiveFilters
                ? t(
                    'No projects match your current filters. Try adjusting your search criteria.',
                    'Hakuna miradi inayolingana na vigezo vyako. Jaribu kubadilisha vigezo vya utafutaji.'
                  )
                : t(
                    'There are no FLLoCA projects available at the moment.',
                    'Hakuna miradi ya FLLoCA inayopatikana kwa sasa.'
                  )}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters}>
                {t('Clear Filters', 'Futa Vigezo')}
              </Button>
            )}
          </div>
        )}

        {/* Projects Grid */}
        {!isLoading && !error && projects.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                language={language}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
