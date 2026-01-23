'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { authApi } from '@/lib/api/auth';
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

const experienceLevels = [
  { value: 'beginner', label: { en: 'Beginner (0-2 years)', sw: 'Mwanzo (miaka 0-2)' } },
  { value: 'intermediate', label: { en: 'Intermediate (3-5 years)', sw: 'Kati (miaka 3-5)' } },
  { value: 'advanced', label: { en: 'Advanced (5+ years)', sw: 'Juu (zaidi ya miaka 5)' } },
];

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  location: z.string().min(1, 'Please select your location'),
  primaryCrop: z.string().optional(),
  experience: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { language } = useSettingsStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      await authApi.register({
        email: data.email,
        password: data.password,
        name: data.name,
        phone: data.phone,
        location: data.location,
        primary_crops: data.primaryCrop ? [data.primaryCrop] : [],
        experience_level: data.experience,
      });

      toast.success(
        t(
          'Account created! Check your email to verify.',
          'Akaunti imeundwa! Angalia barua pepe yako kuthibitisha.'
        )
      );
      router.push('/login');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t('Registration failed', 'Usajili umeshindikana');
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">{t('Create Account', 'Unda Akaunti')}</CardTitle>
        <CardDescription>
          {t('Join thousands of Nakuru farmers', 'Jiunge na maelfu ya wakulima wa Nakuru')}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">{t('Full Name', 'Jina Kamili')}</Label>
            <Input
              id="name"
              placeholder={t('John Kamau', 'John Kamau')}
              {...register('name')}
              disabled={isLoading}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">{t('Email', 'Barua Pepe')}</Label>
            <Input
              id="email"
              type="email"
              placeholder="farmer@example.com"
              {...register('email')}
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone">{t('Phone Number', 'Nambari ya Simu')}</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="0712345678"
              {...register('phone')}
              disabled={isLoading}
            />
            {errors.phone && (
              <p className="text-sm text-destructive">{errors.phone.message}</p>
            )}
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label>{t('Location (Sub-County)', 'Mahali (Kaunti Ndogo)')}</Label>
            <Select
              onValueChange={(value) => setValue('location', value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('Select your location', 'Chagua mahali pako')} />
              </SelectTrigger>
              <SelectContent>
                {nakuruSubCounties.map((county) => (
                  <SelectItem key={county} value={county}>
                    {county}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.location && (
              <p className="text-sm text-destructive">{errors.location.message}</p>
            )}
          </div>

          {/* Primary Crop (Optional) */}
          <div className="space-y-2">
            <Label>
              {t('Primary Farming Activity', 'Shughuli Kuu ya Kilimo')}{' '}
              <span className="text-muted-foreground text-xs">({t('Optional', 'Si lazima')})</span>
            </Label>
            <Select
              onValueChange={(value) => setValue('primaryCrop', value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('What do you farm?', 'Unalima nini?')} />
              </SelectTrigger>
              <SelectContent>
                {primaryCrops.map((crop) => (
                  <SelectItem key={crop.value} value={crop.value}>
                    {crop.label[language]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Experience (Optional) */}
          <div className="space-y-2">
            <Label>
              {t('Farming Experience', 'Uzoefu wa Kilimo')}{' '}
              <span className="text-muted-foreground text-xs">({t('Optional', 'Si lazima')})</span>
            </Label>
            <Select
              onValueChange={(value) => setValue('experience', value)}
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder={t('Your experience level', 'Kiwango chako cha uzoefu')} />
              </SelectTrigger>
              <SelectContent>
                {experienceLevels.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    {level.label[language]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">{t('Password', 'Nenosiri')}</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">{t('Confirm Password', 'Thibitisha Nenosiri')}</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword')}
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('Creating account...', 'Inaunda akaunti...')}
              </>
            ) : (
              t('Create Account', 'Unda Akaunti')
            )}
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            {t('Already have an account?', 'Una akaunti tayari?')}{' '}
            <Link href="/login" className="text-primary hover:underline font-medium">
              {t('Sign In', 'Ingia')}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
