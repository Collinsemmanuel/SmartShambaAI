'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Package,
  Phone,
  Bell,
  Loader2,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import {
  facilitiesApi,
  CreateBookingRequest,
  FACILITY_TYPE_LABELS,
} from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';

// =============================================================================
// TYPES
// =============================================================================

interface BookingPageProps {
  params: Promise<{ id: string }>;
}

type CommodityType = 'potato' | 'maize' | 'beans' | 'wheat' | 'onion' | 'other';
type QuantityUnit = 'kg' | 'bags' | 'tons';
type NotificationPreference = 'whatsapp' | 'sms' | 'web';

// =============================================================================
// CONSTANTS
// =============================================================================

const COMMODITY_OPTIONS: { value: CommodityType; en: string; sw: string }[] = [
  { value: 'potato', en: 'Potato', sw: 'Viazi' },
  { value: 'maize', en: 'Maize', sw: 'Mahindi' },
  { value: 'beans', en: 'Beans', sw: 'Maharagwe' },
  { value: 'wheat', en: 'Wheat', sw: 'Ngano' },
  { value: 'onion', en: 'Onion', sw: 'Vitunguu' },
  { value: 'other', en: 'Other', sw: 'Nyingine' },
];

const QUANTITY_UNIT_OPTIONS: { value: QuantityUnit; en: string; sw: string }[] = [
  { value: 'kg', en: 'Kilograms (kg)', sw: 'Kilogramu (kg)' },
  { value: 'bags', en: 'Bags', sw: 'Magunia' },
  { value: 'tons', en: 'Tons', sw: 'Tani' },
];

const NOTIFICATION_OPTIONS: { value: NotificationPreference; en: string; sw: string }[] = [
  { value: 'whatsapp', en: 'WhatsApp', sw: 'WhatsApp' },
  { value: 'sms', en: 'SMS', sw: 'SMS' },
  { value: 'web', en: 'Web Notification', sw: 'Arifa ya Wavuti' },
];

// =============================================================================
// COMPONENT
// =============================================================================

export default function BookingPage({ params }: BookingPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { language } = useSettingsStore();
  const { user, token, isAuthenticated } = useAuthStore();

  // Translation helper
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Form state
  const [formData, setFormData] = useState<Partial<CreateBookingRequest>>({
    facility_id: id,
    purpose: '',
    commodity_type: '',
    quantity: undefined,
    quantity_unit: 'kg',
    start_date: '',
    end_date: '',
    contact_phone: '',
    notification_preference: 'whatsapp',
  });

  const [success, setSuccess] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated && !token) {
      const returnUrl = encodeURIComponent(`/map/facilities/${id}/book`);
      router.push(`/auth/login?returnUrl=${returnUrl}`);
    }
  }, [isAuthenticated, token, id, router]);

  // Pre-fill phone from user profile
  useEffect(() => {
    if (user?.phone_number || user?.whatsapp_number) {
      setFormData((prev) => ({
        ...prev,
        contact_phone: user.phone_number || user.whatsapp_number || '',
      }));
    }
  }, [user]);

  // Fetch facility details
  const {
    data: facilityData,
    isLoading: facilityLoading,
    error: facilityError,
  } = useQuery({
    queryKey: ['facility', id],
    queryFn: () => facilitiesApi.getFacilityById(id),
    enabled: !!id,
  });

  const facility = facilityData?.data;
  const typeInfo = facility ? FACILITY_TYPE_LABELS[facility.type] : null;

  // Booking mutation
  const bookingMutation = useMutation({
    mutationFn: (data: CreateBookingRequest) =>
      facilitiesApi.createBooking(data, token!),
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => router.push(`/map/facilities/${id}`), 2000);
    },
  });

  // Form validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.purpose?.trim()) {
      errors.purpose = t('Purpose is required', 'Kusudi linahitajika');
    }

    if (!formData.commodity_type) {
      errors.commodity_type = t(
        'Please select a commodity type',
        'Tafadhali chagua aina ya bidhaa'
      );
    }

    if (!formData.quantity || formData.quantity <= 0) {
      errors.quantity = t(
        'Please enter a valid quantity',
        'Tafadhali ingiza kiasi halali'
      );
    }

    if (!formData.start_date) {
      errors.start_date = t('Start date is required', 'Tarehe ya kuanza inahitajika');
    } else {
      const startDate = new Date(formData.start_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (startDate < today) {
        errors.start_date = t(
          'Start date cannot be in the past',
          'Tarehe ya kuanza haiwezi kuwa zamani'
        );
      }
    }

    if (formData.end_date && formData.start_date) {
      const startDate = new Date(formData.start_date);
      const endDate = new Date(formData.end_date);
      if (endDate < startDate) {
        errors.end_date = t(
          'End date must be after start date',
          'Tarehe ya mwisho lazima iwe baada ya tarehe ya kuanza'
        );
      }
    }

    if (!formData.contact_phone?.trim()) {
      errors.contact_phone = t(
        'Contact phone is required',
        'Nambari ya simu inahitajika'
      );
    } else {
      // Basic phone validation for Kenyan numbers
      const phoneRegex = /^(\+254|0)[17]\d{8}$/;
      const cleanPhone = formData.contact_phone.replace(/\s/g, '');
      if (!phoneRegex.test(cleanPhone)) {
        errors.contact_phone = t(
          'Please enter a valid Kenyan phone number',
          'Tafadhali ingiza nambari halali ya simu ya Kenya'
        );
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const bookingData: CreateBookingRequest = {
      facility_id: id,
      purpose: formData.purpose,
      commodity_type: formData.commodity_type,
      quantity: formData.quantity,
      quantity_unit: formData.quantity_unit,
      start_date: formData.start_date!,
      end_date: formData.end_date || undefined,
      contact_phone: formData.contact_phone,
      notification_preference: formData.notification_preference as
        | 'telegram'
        | 'whatsapp'
        | 'web'
        | 'sms',
    };

    bookingMutation.mutate(bookingData);
  };

  // Handle input changes
  const handleInputChange = (field: keyof CreateBookingRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when user starts typing
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Loading state while checking auth
  if (!isAuthenticated && !token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Success state
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6 pb-8">
            <div className="flex justify-center mb-4">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-green-600" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">
              {t('Booking Submitted!', 'Uhifadhi Umewasilishwa!')}
            </h2>
            <p className="text-muted-foreground mb-4">
              {t(
                'Your booking request has been submitted. You will receive a confirmation soon.',
                'Ombi lako la uhifadhi limewasilishwa. Utapata uthibitisho hivi karibuni.'
              )}
            </p>
            <p className="text-sm text-muted-foreground">
              {t('Redirecting...', 'Inaelekeza...')}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container max-w-2xl mx-auto px-4 py-4">
          <Button variant="ghost" size="sm" asChild className="mb-4">
            <Link href={`/map/facilities/${id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('Back to Facility', 'Rudi kwa Kituo')}
            </Link>
          </Button>

          {/* Facility Context */}
          {facilityLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          ) : facilityError ? (
            <p className="text-destructive text-sm">
              {t('Failed to load facility details', 'Imeshindwa kupakia maelezo ya kituo')}
            </p>
          ) : facility ? (
            <div className="flex items-center gap-3">
              <div
                className="flex items-center justify-center w-12 h-12 rounded-lg shrink-0"
                style={{ backgroundColor: `${typeInfo?.color}20` }}
              >
                <span className="text-2xl">{typeInfo?.icon || '📍'}</span>
              </div>
              <div>
                <h1 className="text-lg font-semibold">{facility.name}</h1>
                <p className="text-sm text-muted-foreground">
                  {language === 'sw' ? typeInfo?.sw : typeInfo?.en}
                  {facility.ward && ` - ${facility.ward}`}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Form */}
      <div className="container max-w-2xl mx-auto px-4 py-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {t('Book This Facility', 'Hifadhi Kituo Hiki')}
            </CardTitle>
            <CardDescription>
              {t(
                'Fill in the details below to request a booking',
                'Jaza maelezo hapa chini kuomba uhifadhi'
              )}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Purpose */}
              <div className="space-y-2">
                <Label htmlFor="purpose">
                  {t('Purpose', 'Kusudi')} <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="purpose"
                  placeholder={t(
                    'e.g., Store potatoes for 2 weeks',
                    'k.m., Hifadhi viazi kwa wiki 2'
                  )}
                  value={formData.purpose || ''}
                  onChange={(e) => handleInputChange('purpose', e.target.value)}
                  className={validationErrors.purpose ? 'border-destructive' : ''}
                />
                {validationErrors.purpose && (
                  <p className="text-sm text-destructive">{validationErrors.purpose}</p>
                )}
              </div>

              {/* Commodity Type */}
              <div className="space-y-2">
                <Label>
                  {t('Commodity Type', 'Aina ya Bidhaa')}{' '}
                  <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.commodity_type || ''}
                  onValueChange={(value) => handleInputChange('commodity_type', value)}
                >
                  <SelectTrigger
                    className={`w-full ${
                      validationErrors.commodity_type ? 'border-destructive' : ''
                    }`}
                  >
                    <SelectValue
                      placeholder={t('Select commodity', 'Chagua bidhaa')}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {COMMODITY_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          {language === 'sw' ? option.sw : option.en}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {validationErrors.commodity_type && (
                  <p className="text-sm text-destructive">
                    {validationErrors.commodity_type}
                  </p>
                )}
              </div>

              {/* Quantity and Unit */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">
                    {t('Quantity', 'Kiasi')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    placeholder={t('Enter amount', 'Ingiza kiasi')}
                    value={formData.quantity || ''}
                    onChange={(e) =>
                      handleInputChange('quantity', parseFloat(e.target.value) || 0)
                    }
                    className={validationErrors.quantity ? 'border-destructive' : ''}
                  />
                  {validationErrors.quantity && (
                    <p className="text-sm text-destructive">{validationErrors.quantity}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t('Unit', 'Kipimo')}</Label>
                  <Select
                    value={formData.quantity_unit || 'kg'}
                    onValueChange={(value) => handleInputChange('quantity_unit', value)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {QUANTITY_UNIT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {language === 'sw' ? option.sw : option.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start_date">
                    {t('Start Date', 'Tarehe ya Kuanza')}{' '}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date || ''}
                    onChange={(e) => handleInputChange('start_date', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className={validationErrors.start_date ? 'border-destructive' : ''}
                  />
                  {validationErrors.start_date && (
                    <p className="text-sm text-destructive">{validationErrors.start_date}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="end_date">
                    {t('End Date', 'Tarehe ya Mwisho')}{' '}
                    <span className="text-muted-foreground text-xs">
                      ({t('Optional', 'Si lazima')})
                    </span>
                  </Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date || ''}
                    onChange={(e) => handleInputChange('end_date', e.target.value)}
                    min={formData.start_date || new Date().toISOString().split('T')[0]}
                    className={validationErrors.end_date ? 'border-destructive' : ''}
                  />
                  {validationErrors.end_date && (
                    <p className="text-sm text-destructive">{validationErrors.end_date}</p>
                  )}
                </div>
              </div>

              {/* Contact Phone */}
              <div className="space-y-2">
                <Label htmlFor="contact_phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  {t('Contact Phone', 'Nambari ya Simu')}{' '}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="contact_phone"
                  type="tel"
                  placeholder={t('e.g., 0712345678', 'k.m., 0712345678')}
                  value={formData.contact_phone || ''}
                  onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                  className={validationErrors.contact_phone ? 'border-destructive' : ''}
                />
                {validationErrors.contact_phone && (
                  <p className="text-sm text-destructive">
                    {validationErrors.contact_phone}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {t(
                    'We will contact you on this number regarding your booking',
                    'Tutakuwasiliana kupitia nambari hii kuhusu uhifadhi wako'
                  )}
                </p>
              </div>

              {/* Notification Preference */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  {t('Notification Preference', 'Upendeleo wa Arifa')}
                </Label>
                <RadioGroup
                  value={formData.notification_preference || 'whatsapp'}
                  onValueChange={(value) =>
                    handleInputChange('notification_preference', value)
                  }
                  className="grid grid-cols-3 gap-4"
                >
                  {NOTIFICATION_OPTIONS.map((option) => (
                    <div key={option.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={option.value} id={option.value} />
                      <Label
                        htmlFor={option.value}
                        className="text-sm font-normal cursor-pointer"
                      >
                        {language === 'sw' ? option.sw : option.en}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* Error Message */}
              {bookingMutation.isError && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <p className="text-sm text-destructive">
                    {t(
                      'Failed to submit booking. Please try again.',
                      'Imeshindwa kuwasilisha uhifadhi. Tafadhali jaribu tena.'
                    )}
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => router.back()}
                  disabled={bookingMutation.isPending}
                >
                  {t('Cancel', 'Ghairi')}
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={bookingMutation.isPending}
                >
                  {bookingMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t('Submitting...', 'Inawasilisha...')}
                    </>
                  ) : (
                    t('Submit Booking', 'Wasilisha Uhifadhi')
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Help Text */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>
            {t(
              'Need help? Contact the facility directly or call our support line.',
              'Unahitaji msaada? Wasiliana na kituo moja kwa moja au piga simu kwa msaada wetu.'
            )}
          </p>
          {facility?.contact_phone && (
            <p className="mt-2">
              {t('Facility contact', 'Mawasiliano ya kituo')}:{' '}
              <a
                href={`tel:${facility.contact_phone}`}
                className="text-primary hover:underline"
              >
                {facility.contact_phone}
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
