'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User as UserIcon, Phone, MapPin, Wheat, Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authApi } from '@/lib/api/auth';
import type { User } from '@/lib/api/auth';
import { toast } from 'sonner';

const nakuruSubCounties = [
  'Nakuru Town East',
  'Nakuru Town West',
  'Naivasha',
  'Gilgil',
  'Molo',
  'Njoro',
  'Rongai',
  'Subukia',
  'Kuresoi North',
  'Kuresoi South',
  'Bahati',
];

const primaryCrops = [
  { value: 'maize', label: { en: 'Maize', sw: 'Mahindi' } },
  { value: 'wheat', label: { en: 'Wheat', sw: 'Ngano' } },
  { value: 'potatoes', label: { en: 'Potatoes', sw: 'Viazi' } },
  { value: 'vegetables', label: { en: 'Vegetables', sw: 'Mboga' } },
  { value: 'dairy', label: { en: 'Dairy', sw: 'Maziwa' } },
  { value: 'poultry', label: { en: 'Poultry', sw: 'Kuku' } },
  { value: 'flowers', label: { en: 'Flowers', sw: 'Maua' } },
  { value: 'fruits', label: { en: 'Fruits', sw: 'Matunda' } },
];

const profileSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().optional(),
  phone_number: z.string().optional(),
  sub_county: z.string().optional(),
  farm_size_acres: z.string().optional(),
  farming_experience_years: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { language, setLanguage } = useSettingsStore();
  const { user, token, setUser } = useAuthStore();
  const [selectedCrops, setSelectedCrops] = useState<string[]>(user?.primary_crops || []);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      phone_number: user?.phone_number || '',
      sub_county: user?.sub_county || '',
      farm_size_acres: user?.farm_size_acres?.toString() || '',
      farming_experience_years: user?.farming_experience_years?.toString() || '',
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<User & { primary_crops?: string[]; preferred_language?: 'en' | 'sw' }>) =>
      authApi.updateProfile(data, token!),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      queryClient.invalidateQueries({ queryKey: ['user-progress'] });
      toast.success(t('Profile updated successfully', 'Wasifu umesasishwa'));
    },
    onError: (error: Error) => {
      toast.error(error.message || t('Failed to update profile', 'Imeshindikana kusasisha wasifu'));
    },
  });

  const onSubmit = (data: ProfileForm) => {
    updateMutation.mutate({
      first_name: data.first_name,
      last_name: data.last_name,
      phone_number: data.phone_number,
      sub_county: data.sub_county,
      farm_size_acres: data.farm_size_acres ? parseFloat(data.farm_size_acres) : undefined,
      farming_experience_years: data.farming_experience_years ? parseInt(data.farming_experience_years) : undefined,
      primary_crops: selectedCrops,
      preferred_language: language,
    });
  };

  const toggleCrop = (crop: string) => {
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  return (
    <div className="container py-8 px-4 max-w-2xl">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        {t('Profile Settings', 'Mipangilio ya Wasifu')}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              {t('Personal Information', 'Taarifa Binafsi')}
            </CardTitle>
            <CardDescription>
              {t('Update your personal details', 'Sasisha taarifa zako binafsi')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">{t('First Name', 'Jina la Kwanza')}</Label>
                <Input
                  id="first_name"
                  {...register('first_name')}
                  placeholder={t('John', 'John')}
                />
                {errors.first_name && (
                  <p className="text-sm text-destructive">{errors.first_name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="last_name">{t('Last Name', 'Jina la Mwisho')}</Label>
                <Input
                  id="last_name"
                  {...register('last_name')}
                  placeholder={t('Kamau', 'Kamau')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone_number">{t('Phone Number', 'Nambari ya Simu')}</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone_number"
                  {...register('phone_number')}
                  placeholder="0712345678"
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t('Preferred Language', 'Lugha Unayopendelea')}</Label>
              <Select value={language} onValueChange={(val) => setLanguage(val as 'en' | 'sw')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="sw">Kiswahili</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {t('Location', 'Mahali')}
            </CardTitle>
            <CardDescription>
              {t('Your location in Nakuru County', 'Mahali pako katika Kaunti ya Nakuru')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>{t('Sub-County', 'Kaunti Ndogo')}</Label>
              <Select
                defaultValue={user?.sub_county}
                onValueChange={(value) => setValue('sub_county', value, { shouldDirty: true })}
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('Select your sub-county', 'Chagua kaunti ndogo yako')} />
                </SelectTrigger>
                <SelectContent>
                  {nakuruSubCounties.map((county) => (
                    <SelectItem key={county} value={county}>
                      {county}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Farming Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wheat className="h-5 w-5" />
              {t('Farming Details', 'Maelezo ya Kilimo')}
            </CardTitle>
            <CardDescription>
              {t('Help us recommend relevant courses', 'Tusaidie kupendekeza kozi zinazofaa')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t('Primary Crops/Activities', 'Mazao/Shughuli Kuu')}</Label>
              <div className="flex flex-wrap gap-2">
                {primaryCrops.map((crop) => (
                  <Button
                    key={crop.value}
                    type="button"
                    variant={selectedCrops.includes(crop.value) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => toggleCrop(crop.value)}
                    className="gap-1"
                  >
                    {selectedCrops.includes(crop.value) && <Check className="h-3 w-3" />}
                    {crop.label[language]}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="farm_size_acres">
                  {t('Farm Size (acres)', 'Ukubwa wa Shamba (ekari)')}
                </Label>
                <Input
                  id="farm_size_acres"
                  type="number"
                  step="0.5"
                  min="0"
                  {...register('farm_size_acres')}
                  placeholder="2.5"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="farming_experience_years">
                  {t('Years of Experience', 'Miaka ya Uzoefu')}
                </Label>
                <Input
                  id="farming_experience_years"
                  type="number"
                  min="0"
                  {...register('farming_experience_years')}
                  placeholder="5"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <Button
          type="submit"
          className="w-full"
          disabled={updateMutation.isPending || (!isDirty && selectedCrops.join() === (user?.primary_crops || []).join())}
        >
          {updateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('Saving...', 'Inahifadhi...')}
            </>
          ) : (
            t('Save Changes', 'Hifadhi Mabadiliko')
          )}
        </Button>
      </form>
    </div>
  );
}
