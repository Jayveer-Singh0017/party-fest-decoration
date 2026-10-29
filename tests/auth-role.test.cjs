const { describe, it } = require('node:test');
const assert = require('node:assert');

// Mirrors resolveUserRole from src/services/authService.ts
const resolveUserRole = (authUser, profile) => {
  if (profile?.role === 'admin') return 'admin';
  const appRole = authUser?.app_metadata?.role;
  if (typeof appRole === 'string' && appRole.toLowerCase() === 'admin') return 'admin';
  const userRole = authUser?.user_metadata?.role;
  if (typeof userRole === 'string' && userRole.toLowerCase() === 'admin') return 'admin';
  return 'customer';
};

describe('Admin Authentication & Multi-Source Role Verification', () => {
  it('identifies admin role from public.profiles table', () => {
    const authUser = { id: 'u1', email: 'admin@partyfest.com' };
    const profile = { id: 'u1', role: 'admin' };
    assert.strictEqual(resolveUserRole(authUser, profile), 'admin');
  });

  it('identifies admin role from auth app_metadata', () => {
    const authUser = {
      id: 'u2',
      email: 'admin@partyfest.com',
      app_metadata: { role: 'admin' },
    };
    const profile = null;
    assert.strictEqual(resolveUserRole(authUser, profile), 'admin');
  });

  it('identifies admin role from auth user_metadata', () => {
    const authUser = {
      id: 'u3',
      email: 'admin@partyfest.com',
      user_metadata: { role: 'admin' },
    };
    const profile = { id: 'u3', role: 'customer' }; // Out-of-sync profile record
    assert.strictEqual(resolveUserRole(authUser, profile), 'admin');
  });

  it('defaults to customer for standard users without admin claims', () => {
    const authUser = {
      id: 'u4',
      email: 'customer@gmail.com',
      user_metadata: { full_name: 'Regular Customer' },
    };
    const profile = { id: 'u4', role: 'customer' };
    assert.strictEqual(resolveUserRole(authUser, profile), 'customer');
  });

  it('safely handles unauthenticated/null inputs', () => {
    assert.strictEqual(resolveUserRole(null, null), 'customer');
    assert.strictEqual(resolveUserRole(undefined, undefined), 'customer');
  });
});

