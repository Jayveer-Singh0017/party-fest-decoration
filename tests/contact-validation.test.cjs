const { describe, it } = require('node:test');
const assert = require('node:assert');

// Mirrors validation rules from ContactPage.tsx
const validateContactMessage = (data) => {
  const errors = [];
  if (!data.name || !data.name.trim()) {
    errors.push('Name is required');
  }
  const cleanPhone = (data.phone || '').replace(/\D/g, '');
  if (cleanPhone.length < 10) {
    errors.push('Valid 10-digit phone number is required');
  }
  if (!data.message || !data.message.trim()) {
    errors.push('Message is required');
  }
  if (!data.agree) {
    errors.push('Acknowledgement is required');
  }
  return { valid: errors.length === 0, errors };
};

describe('Contact Form Validation & Submission Logic', () => {
  it('accepts complete contact inquiries', () => {
    const validData = {
      name: 'Jayveer',
      phone: '9980842343',
      email: 'jayveer15sept@gmail.com',
      occasion: 'Birthday Celebration',
      message: 'Need decor for birthday party on Saturday',
      agree: true,
    };
    const result = validateContactMessage(validData);
    assert.strictEqual(result.valid, true);
    assert.strictEqual(result.errors.length, 0);
  });

  it('rejects contact inquiry with empty message', () => {
    const result = validateContactMessage({
      name: 'Jayveer',
      phone: '9980842343',
      message: '   ',
      agree: true,
    });
    assert.strictEqual(result.valid, false);
    assert.ok(result.errors.some((e) => e.includes('Message')));
  });

  it('rejects unacknowledged privacy policy', () => {
    const result = validateContactMessage({
      name: 'Jayveer',
      phone: '9980842343',
      message: 'Hello',
      agree: false,
    });
    assert.strictEqual(result.valid, false);
  });
});

