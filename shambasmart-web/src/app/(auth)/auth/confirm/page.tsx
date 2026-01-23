'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

function ConfirmEmailContent() {
  const router = useRouter();
  const { language } = useSettingsStore();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  useEffect(() => {
    const handleConfirmation = async () => {
      try {
        // Supabase sends tokens via URL hash fragment
        // The hash is accessible on the client side
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');

        // Also check for error in hash
        const errorDescription = hashParams.get('error_description');
        if (errorDescription) {
          throw new Error(errorDescription);
        }

        if (accessToken && refreshToken) {
          // Set the session with the tokens from the URL
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            throw sessionError;
          }

          setStatus('success');

          // Redirect to login after 3 seconds
          setTimeout(() => {
            router.push('/login?confirmed=true');
          }, 3000);
        } else if (type === 'recovery') {
          // This is a password reset flow
          router.push('/reset-password');
        } else {
          // No tokens found, might be an invalid or expired link
          throw new Error('Invalid or expired confirmation link');
        }
      } catch (err) {
        console.error('Email confirmation error:', err);
        setError(err instanceof Error ? err.message : 'Confirmation failed');
        setStatus('error');
      }
    };

    // Small delay to ensure hash is available
    setTimeout(handleConfirmation, 100);
  }, [router]);

  return (
    <Card className="text-center">
      <CardHeader>
        <CardTitle className="text-2xl">
          {status === 'loading' && t('Confirming Email...', 'Inathibitisha Barua Pepe...')}
          {status === 'success' && t('Email Confirmed!', 'Barua Pepe Imethibitishwa!')}
          {status === 'error' && t('Confirmation Failed', 'Uthibitisho Umeshindikana')}
        </CardTitle>
        <CardDescription>
          {status === 'loading' && t('Please wait while we verify your email.', 'Tafadhali subiri tunapothibitisha barua pepe yako.')}
          {status === 'success' && t('Your account has been verified successfully.', 'Akaunti yako imethibitishwa kikamilifu.')}
          {status === 'error' && (error || t('There was a problem confirming your email.', 'Kumetokea tatizo kuthibitisha barua pepe yako.'))}
        </CardDescription>
      </CardHeader>

      <CardContent className="py-8">
        {status === 'loading' && (
          <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
        )}
        {status === 'success' && (
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto" />
        )}
        {status === 'error' && (
          <XCircle className="h-16 w-16 text-red-600 mx-auto" />
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3">
        {status === 'success' && (
          <>
            <p className="text-sm text-muted-foreground">
              {t('Redirecting to login...', 'Inaelekeza kwenye kuingia...')}
            </p>
            <Button asChild className="w-full">
              <Link href="/login">{t('Go to Login', 'Nenda Kuingia')}</Link>
            </Button>
          </>
        )}
        {status === 'error' && (
          <>
            <Button asChild className="w-full">
              <Link href="/register">{t('Try Again', 'Jaribu Tena')}</Link>
            </Button>
            <Button variant="outline" asChild className="w-full">
              <Link href="/">{t('Go Home', 'Nenda Nyumbani')}</Link>
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={
      <Card className="text-center">
        <CardContent className="py-12">
          <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto" />
        </CardContent>
      </Card>
    }>
      <ConfirmEmailContent />
    </Suspense>
  );
}
