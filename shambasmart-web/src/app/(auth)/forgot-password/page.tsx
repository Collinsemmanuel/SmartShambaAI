'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { authApi } from '@/lib/api/auth';
import { toast } from 'sonner';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const { language } = useSettingsStore();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    try {
      await authApi.forgotPassword(data.email);
      setEmailSent(true);
      toast.success(t('Reset email sent!', 'Barua pepe ya kubadilisha imetumwa!'));
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t('Failed to send reset email', 'Imeshindikana kutuma barua pepe');
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <Card>
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Mail className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">{t('Check Your Email', 'Angalia Barua Pepe Yako')}</CardTitle>
          <CardDescription>
            {t(
              'We sent you a link to reset your password. Check your inbox.',
              'Tumekutumia kiungo cha kubadilisha nenosiri. Angalia kikasha chako.'
            )}
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex flex-col gap-4">
          <Button variant="outline" asChild className="w-full">
            <Link href="/login">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('Back to Login', 'Rudi Kuingia')}
            </Link>
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            {t("Didn't receive the email?", 'Hujapata barua pepe?')}{' '}
            <button
              onClick={() => setEmailSent(false)}
              className="text-primary hover:underline font-medium"
            >
              {t('Try again', 'Jaribu tena')}
            </button>
          </p>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">{t('Forgot Password?', 'Umesahau Nenosiri?')}</CardTitle>
        <CardDescription>
          {t(
            "Enter your email and we'll send you a reset link",
            'Weka barua pepe yako na tutakutumia kiungo cha kubadilisha'
          )}
        </CardDescription>
      </CardHeader>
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
        </CardContent>

        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('Sending...', 'Inatuma...')}
              </>
            ) : (
              t('Send Reset Link', 'Tuma Kiungo cha Kubadilisha')
            )}
          </Button>

          <Button variant="ghost" asChild className="w-full">
            <Link href="/login">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('Back to Login', 'Rudi Kuingia')}
            </Link>
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
