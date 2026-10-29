import React, { useState } from 'react';
import { MapPin, CheckCircle2, AlertTriangle, XCircle, Clock, Truck } from 'lucide-react';
import { verifyPinCode, PinVerificationResult } from '../../config/businessConfig';

interface PinCodeCheckerProps {
  onVerified?: (pin: string, areaName: string) => void;
  compact?: boolean;
}

export const PinCodeChecker: React.FC<PinCodeCheckerProps> = ({ onVerified, compact = false }) => {
  const [pin, setPin] = useState('');
  const [result, setResult] = useState<PinVerificationResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin) return;

    setIsChecking(true);
    setTimeout(() => {
      const res = verifyPinCode(pin);
      setResult(res);
      setIsChecking(false);
      if (res.isServiced && res.areaName && onVerified) {
        onVerified(pin, res.areaName);
      }
    }, 300);
  };

  return (
    <div
      style={{
        background: compact ? 'transparent' : 'var(--color-bg-card)',
        padding: compact ? '0' : '20px',
        borderRadius: 'var(--radius-md)',
        border: compact ? 'none' : '1px solid var(--border-subtle)',
      }}
    >
      <form onSubmit={handleCheck} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <MapPin
            size={18}
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-gold-600)',
            }}
          />
          <input
            type="text"
            value={pin}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              setPin(val);
              if (result) setResult(null);
            }}
            placeholder="Enter 6-digit PIN code (e.g. 110049)"
            className="form-control"
            style={{ paddingLeft: '40px', height: '46px' }}
            maxLength={6}
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={pin.length < 6 || isChecking}
          style={{ height: '46px', padding: '0 20px', opacity: pin.length < 6 ? 0.7 : 1 }}
        >
          {isChecking ? 'Checking...' : 'Check'}
        </button>
      </form>

      {/* Result feedback */}
      {result && (
        <div
          style={{
            marginTop: '12px',
            padding: '12px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.875rem',
            lineHeight: 1.5,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            backgroundColor:
              result.status === 'verified'
                ? 'var(--color-success-bg)'
                : result.status === 'invalid'
                ? 'var(--color-danger-bg)'
                : 'var(--color-warning-bg)',
            color:
              result.status === 'verified'
                ? 'var(--color-success)'
                : result.status === 'invalid'
                ? 'var(--color-danger)'
                : 'var(--color-warning)',
            border: `1px solid ${
              result.status === 'verified'
                ? 'rgba(21, 128, 61, 0.2)'
                : result.status === 'invalid'
                ? 'rgba(190, 18, 60, 0.2)'
                : 'rgba(180, 83, 9, 0.2)'
            }`,
          }}
          className="animate-fade-in"
        >
          {result.status === 'verified' ? (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          ) : result.status === 'invalid' ? (
            <XCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          ) : (
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          )}

          <div>
            <div style={{ fontWeight: 600, marginBottom: '2px' }}>
              {result.status === 'verified'
                ? `Delivery Available in ${result.areaName}`
                : result.status === 'invalid'
                ? 'Invalid PIN Code'
                : 'Out of Standard Automated Coverage'}
            </div>
            <div>{result.deliveryNote}</div>

            {result.status === 'verified' && (
              <div
                style={{
                  display: 'flex',
                  gap: '14px',
                  marginTop: '8px',
                  fontSize: '0.8rem',
                  color: 'var(--color-text-secondary)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={13} style={{ color: 'var(--color-gold-600)' }} />
                  Lead Time: ~{result.leadTimeHours} Hours
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Truck size={13} style={{ color: 'var(--color-success)' }} />
                  Zero Delivery Surcharge
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
