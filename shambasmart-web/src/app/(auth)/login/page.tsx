'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { authApi } from '@/lib/api/auth';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  const { language } = useSettingsStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailConfirmed, setEmailConfirmed] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Check if user just confirmed their email
  useEffect(() => {
    if (searchParams.get('confirmed') === 'true') {
      setEmailConfirmed(true);
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data.email, data.password);

      if (response.user && response.token) {
        setAuth(response.user, response.token);
        toast.success(t('Welcome back!', 'Karibu tena!'));
        router.push('/dashboard');
      } else {
        toast.error(t('Login failed. Please try again.', 'Kuingia kumeshindikana. Jaribu tena.'));
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t('Invalid email or password', 'Barua pepe au nenosiri si sahihi');
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">{t('Welcome Back', 'Karibu Tena')}</CardTitle>
        <CardDescription>
          {t('Sign in to continue learning', 'Ingia kuendelea kujifunza')}
        </CardDescription>
      </CardHeader>
      {emailConfirmed && (
        <div className="px-6 pb-2">
          <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
            <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
            <span>
              {t(
                'Email confirmed successfully! You can now sign in.',
                'Barua pepe imethibitishwa! Sasa unaweza kuingia.'
              )}
            </span>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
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

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t('Password', 'Nenosiri')}</Label>
              <Link
                href="/forgot-password"
                className="text-sm text-primary hover:underline"
              >
                {t('Forgot password?', 'Umesahau nenosiri?')}
              </Link>
            </div>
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
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('Signing in...', 'Inaingia...')}
              </>
            ) : (
              t('Sign In', 'Ingia')
            )}
          </Button>

          <p className="text-sm text-center text-muted-foreground">
            {t("Don't have an account?", 'Huna akaunti?')}{' '}
            <Link href="/register" className="text-primary hover:underline font-medium">
              {t('Register', 'Jisajili')}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <Card>
        <CardHeader className="text-center">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-4 w-64 mx-auto mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-full" />
        </CardFooter>
      </Card>
    }>
      <LoginContent />
    </Suspense>
  );
}
