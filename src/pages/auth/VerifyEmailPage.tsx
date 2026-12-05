import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [digits, setDigits] = useState(['4', '8', '2', '9', '1', '0']);
  const [status, setStatus] = useState<'pending' | 'verifying' | 'verified'>('pending');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) {
      const nextInput = document.getElementById(`otp-${idx + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length < 6) {
      toast.error('Please enter the 6-digit verification code');
      return;
    }
    setStatus('verifying');
    await authService.verifyOtp(code);
    setStatus('verified');
    toast.success('Email verified successfully');
    setTimeout(() => navigate('/onboarding'), 900);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
      <div className="mb-6">
        <Link to="/">
          <BrandLogo />
        </Link>
      </div>

      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <MailCheck className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl">Verify your email</CardTitle>
          <CardDescription>
            We sent a 6-digit verification code to{' '}
            <strong className="text-foreground">{user.email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex justify-center">
            <Badge variant={status === 'verified' ? 'success' : 'accent'}>
              {status === 'verified'
                ? 'Verified — Redirecting to Onboarding'
                : status === 'verifying'
                  ? 'Verifying Code...'
                  : 'Awaiting Verification (Demo code pre-filled)'}
            </Badge>
          </div>

          <div className="flex justify-center gap-2">
            {digits.map((d, idx) => (
              <Input
                key={idx}
                id={`otp-${idx}`}
                value={d}
                onChange={(e) => handleChange(idx, e.target.value)}
                maxLength={1}
                className="h-12 w-11 text-center text-lg font-mono font-bold"
              />
            ))}
          </div>

          <Button
            variant="gradient"
            className="w-full"
            onClick={handleVerify}
            disabled={status !== 'pending'}
          >
            {status === 'verifying' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : status === 'verified' ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Verified
              </>
            ) : (
              'Verify & Continue'
            )}
          </Button>

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
            <span>Didn&apos;t receive the code?</span>
            <button
              type="button"
              disabled={cooldown > 0}
              onClick={() => {
                setCooldown(30);
                toast.info('A new verification OTP has been sent');
              }}
              className="inline-flex items-center gap-1 text-primary hover:underline disabled:opacity-50"
            >
              <RefreshCw className="h-3 w-3" />
              {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
