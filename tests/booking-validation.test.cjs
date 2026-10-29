const { describe, it } = require('node:test');
const assert = require('node:assert');

// Mirrors validation rules from ProductDetailPage.tsx & AppContext.tsx
const validateBooking = (data) => {
  const errors = [];
  if (!data.customerName || !data.customerName.trim()) {
    errors.push('Full name is required');
  }
  const cleanPhone = (data.customerPhone || '').replace(/\D/g, '');
  if (cleanPhone.length < 10) {
    errors.push('Valid 10-digit phone number is required');
  }
  const cleanPin = (data.pinCode || '').replace(/\D/g, '');
  if (cleanPin.length !== 6) {
    errors.push('Valid 6-digit PIN code is required');
  }
  if (!data.eventDate) {
    errors.push('Event date is required');
  } else {
    const today = new Date().toISOString().split('T')[0];
    if (data.eventDate < today) {
      errors.push('Event date cannot be in the past');
    }
  }
  if (!data.address || !data.address.trim()) {
    errors.push('Venue address is required');
  }
  if (!data.agreeTerms) {
    errors.push('Policy acknowledgement is required');
  }
  return { valid: errors.length === 0, errors };
};

describe('Booking Form Validation & Business Logic', () => {
  it('accepts valid booking inquiries with future date and 10-digit phone', () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const validData = {
      customerName: 'Jayveer Singh',
      customerPhone: '9980842343',
      pinCode: '110059',
      address: 'Uttam Nagar, Delhi',
      eventDate: tomorrow,
      timeSlot: '03:00 PM – 06:00 PM',
      agreeTerms: true,
    };
    const result = validateBooking(validData);
    assert.strictEqual(result.valid, true);
    assert.strictEqual(result.errors.length, 0);
  });

  it('rejects missing customer name', () => {
    const result = validateBooking({
      customerName: '   ',
      customerPhone: '9980842343',
      pinCode: '110059',
      address: 'Delhi',
      eventDate: '2027-01-01',
      agreeTerms: true,
    });
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('name')));
  });

  it('rejects phone numbers with fewer than 10 digits', () => {
    const result = validateBooking({
      customerName: 'Jayveer',
      customerPhone: '998084',
      pinCode: '110059',
      address: 'Delhi',
      eventDate: '2027-01-01',
      agreeTerms: true,
    });
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('10-digit')));
  });

  it('rejects invalid PIN codes (not 6 digits)', () => {
    const result = validateBooking({
      customerName: 'Jayveer',
      customerPhone: '9980842343',
      pinCode: '110',
      address: 'Delhi',
      eventDate: '2027-01-01',
      agreeTerms: true,
    });
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('6-digit')));
  });

  it('rejects event dates in the past', () => {
    const result = validateBooking({
      customerName: 'Jayveer',
      customerPhone: '9980842343',
      pinCode: '110059',
      address: 'Delhi',
      eventDate: '2020-01-01',
      agreeTerms: true,
    });
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('past')));
  });
});

