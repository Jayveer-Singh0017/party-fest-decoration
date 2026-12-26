import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FolderTree,
  CalendarCheck,
  Settings,
  LogOut,
  Search,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Star,
  X,
  ChevronLeft,
  ChevronRight,
  MoveLeft,
  MoveRight,
  Menu,
  MessageCircle,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../config/businessConfig';
import { BookingStatus, Product, Category } from '../types';
import { SEOHead } from '../components/common/SEOHead';
import { uploadImageFile, STUDIO_GALLERY_PRESETS } from '../utils/imageStorage';
import { ErrorBoundary } from '../components/common/ErrorBoundary';
import { BrandIcon } from '../components/common/BrandLogo';

type AdminTab = 'dashboard' | 'decorations' | 'add-decoration' | 'categories' | 'bookings' | 'settings';

const getCustomerWhatsAppUrl = (
  phone: string,
  bookingId: string
): string | undefined => {

  const digits = phone.replace(/\D/g, '');

  const mobile =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits;

  if (!/^[0-9]{10}$/.test(mobile)) {
    return undefined;
  }

  const message =
    `Hello! This is PartyFest Decoration regarding your booking ${bookingId}.`;

  return `https://wa.me/91${mobile}?text=${encodeURIComponent(message)}`;
};

export const AdminDashboardContent: React.FC = () => {
  const {
  isAdminLoggedIn,
  isAuthLoading,
  currentUser,
  loginAdmin,
    logoutAdmin,
    inquiries,
    refreshInquiries,
    updateInquiryStatus,
    products,
    updateProduct,
    addProduct,
    deleteProduct,
    toggleProductStatus,
    categories,
    addCategory,
    updateCategory,
    deleteCategory,
    businessSettings,
    updateBusinessSettings,
    isDbConnected,
    isSupabaseConfigured,
  } = useApp();

  // Authentication state
  const [adminEmail, setAdminEmail] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginErrorMessage, setLoginErrorMessage] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Active Navigation
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isSidebarOpenMobile, setIsSidebarOpenMobile] = useState(false);

  // Live Refresh Bookings Loading State
  const [isRefreshingBookings, setIsRefreshingBookings] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Feedback notifications
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // --- Manage Decorations State ---
  const [decorSearch, setDecorSearch] = useState('');
  const [decorCategoryFilter, setDecorCategoryFilter] = useState('ALL');
  const [decorStatusFilter, setDecorStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [decorSortBy, setDecorSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'title'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Modals
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [selectedInquiryForEdit, setSelectedInquiryForEdit] = useState<string | null>(null);
  const [inquiryNewStatus, setInquiryNewStatus] = useState<BookingStatus>('CONFIRMED');
  const [inquiryStatusNote, setInquiryStatusNote] = useState('');

  // Category Modal
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryData, setNewCategoryData] = useState<Partial<Category>>({
    name: '',
    shortDescription: '',
    description: '',
    bannerImage: '/images/birthday-decor.jpg',
    iconName: 'Sparkles',
  });

  // Settings form state
  const [settingsForm, setSettingsForm] = useState({ ...businessSettings });

  // Handle Admin Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErrorMessage(null);
    setIsLoggingIn(true);

    try {
      const res = await loginAdmin(
      adminEmail.trim(),
      passwordInput
      );

      if (!res.success) {
        setLoginErrorMessage(res.error || 'Authentication failed. Please verify credentials.');
      } else {
        setLoginErrorMessage(null);
        setPasswordInput('');
        setAdminEmail('');
      }
    } catch (err: any) {
      setLoginErrorMessage(err?.message || 'Unexpected login error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Metric calculations
  const activeProductsCount = products.filter((p) => p.isActive && !p.isArchived).length;
  const pendingBookingsCount = inquiries.filter((i) => i.status === 'PENDING_CONFIRMATION').length;
  const confirmedBookingsCount = inquiries.filter((i) => i.status === 'CONFIRMED' || i.status === 'COMPLETED').length;
  const totalPipelineRevenue = inquiries.reduce((sum, item) => sum + (item.totalEstimatedAmount || 0), 0);

  // Filtered Decorations with bulletproof null protection
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (p.isArchived && decorStatusFilter !== 'INACTIVE') return false;

      const titleStr = (p.title || '').toLowerCase();
      const catStr = (p.categoryName || '').toLowerCase();
      const tagsList = Array.isArray(p.tags) ? p.tags : [];
      const searchLower = (decorSearch || '').toLowerCase();

      const matchesSearch =
        !searchLower ||
        titleStr.includes(searchLower) ||
        catStr.includes(searchLower) ||
        tagsList.some((t) => (t || '').toLowerCase().includes(searchLower));

      const matchesCategory = decorCategoryFilter === 'ALL' || p.categoryId === decorCategoryFilter;
      const matchesStatus =
        decorStatusFilter === 'ALL'
          ? true
          : decorStatusFilter === 'ACTIVE'
          ? p.isActive && !p.isArchived
          : !p.isActive || p.isArchived;

      return matchesSearch && matchesCategory && matchesStatus;
    }).sort((a, b) => {
      if (decorSortBy === 'price-asc') return (a.currentPrice || 0) - (b.currentPrice || 0);
      if (decorSortBy === 'price-desc') return (b.currentPrice || 0) - (a.currentPrice || 0);
      if (decorSortBy === 'title') return (a.title || '').localeCompare(b.title || '');
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });
  }, [products, decorSearch, decorCategoryFilter, decorStatusFilter, decorSortBy]);

  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Delete product handler (Async with confirmation and status notification)
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteProduct(productToDelete.id);
      if (!res.success) {
        showToast(res.message || 'Deletion failed', 'error');
      } else {
        showToast(res.message, res.softDeleted ? 'info' : 'success');
        setProductToDelete(null);
      }
    } catch (err: any) {
      showToast(err?.message || 'Error occurred while deleting decoration', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  // Wait for authentication verification
if (isAuthLoading) {
  return (
    <div style={{ padding: '80px 20px', textAlign: 'center' }}>
      Verifying admin session...
    </div>
  );
}

// Deny access when authentication is unavailable
if (!isSupabaseConfigured) {
  return (
    <div style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h2>Admin Portal Unavailable</h2>
      <p>Authentication service is not configured.</p>
      <Link to="/">Return to Homepage</Link>
    </div>
  );
}

// Login Screen
if (!isAdminLoggedIn || currentUser?.role !== 'admin') {
    return (
      <div style={{ padding: '80px 20px', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SEOHead title="Admin Login | Partyfest Decoration" />
        <div
          className="card"
          style={{
            maxWidth: '420px',
            width: '100%',
            padding: '36px',
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-xl)',
            border: '1px solid var(--border-light)',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <BrandIcon size={48} />
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: isSupabaseConfigured ? 'var(--color-success-bg)' : '#FEF3C7',
              color: isSupabaseConfigured ? 'var(--color-success)' : '#92400E',
              fontSize: '0.75rem',
              fontWeight: 700,
              marginBottom: '14px',
            }}
          >
            <ShieldCheck size={13} />
            <span>Secure Admin Login</span>
          </div>

          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '6px', color: '#17243A' }}>Partyfest Admin Portal</h1>
          <p style={{
  color: '#68758A',
  fontSize: '0.875rem',
  marginBottom: '24px'
}}>
  Sign in with your authorized administrator credentials
  to manage decorations and customer bookings.
</p>

          <form onSubmit={handleLogin}>
            {isSupabaseConfigured && (
              <div className="form-group" style={{ textAlign: 'left', marginBottom: '14px' }}>
                <label className="form-label" style={{ color: '#202B3C' }}>Admin Email:</label>
                <input
                  type="email"
                  placeholder="admin@partyfestdecoration.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="form-control"
                  required
                />
              </div>
            )}

    <div className="form-group" style={{ textAlign: 'left', marginBottom: '16px' }}>
  <label className="form-label" style={{ color: '#202B3C' }}>
    Admin Password:
  </label>
  <input
    type="password"
    placeholder="Enter your admin password"
    value={passwordInput}
    onChange={(e) => setPasswordInput(e.target.value)}
    className="form-control"
    required
  />
</div>

            {loginErrorMessage && (
              <div
                style={{
                  padding: '10px 12px',
                  backgroundColor: 'var(--color-danger-bg)',
                  color: 'var(--color-danger)',
                  fontSize: '0.8rem',
                  borderRadius: '6px',
                  marginBottom: '16px',
                  textAlign: 'left',
                  lineHeight: 1.4,
                }}
              >
                {loginErrorMessage}
              </div>
            )}

            <button
              type="submit"
              className="btn"
              disabled={isLoggingIn}
              style={{
                width: '100%',
                padding: '12px',
                justifyContent: 'center',
                backgroundColor: '#3867D6',
                color: '#FFFFFF',
                fontWeight: 600,
                opacity: isLoggingIn ? 0.7 : 1,
              }}
            >
              <span>{isLoggingIn ? 'Verifying Credentials...' : 'Unlock Admin Panel'}</span>
            </button>

            {/* {!isSupabaseConfigured && (
              <div style={{ marginTop: '14px', fontSize: '0.75rem', color: '#94A3B8' }}>
                Demo passkey: <code>admin123</code>
              </div>
            )} */}

          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell" style={{ backgroundColor: '#F4F6FA', color: '#202B3C' }}>
      <SEOHead title="Admin Dashboard | Partyfest Decoration" />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 1500,
            padding: '12px 18px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: toastMessage.type === 'error' ? 'var(--color-danger)' : toastMessage.type === 'info' ? '#3867D6' : 'var(--color-success)',
            color: '#FFFFFF',
            boxShadow: 'var(--shadow-lg)',
            fontWeight: 600,
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'fadeIn 0.25s ease-out',
          }}
        >
          {toastMessage.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            style={{ background: 'transparent', border: 'none', color: '#FFFFFF', cursor: 'pointer', marginLeft: '8px' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Mobile Top Bar */}
      <div
        style={{
          display: 'none',
          padding: '12px 20px',
          backgroundColor: '#17243A',
          color: '#FFFFFF',
          borderBottom: '1px solid #223452',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
        className="d-lg-none"
      >
        <button
          onClick={() => setIsSidebarOpenMobile(!isSidebarOpenMobile)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#FFFFFF', background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <Menu size={18} />
          <span style={{ fontSize: '0.85rem' }}>Menu</span>
        </button>
        <div style={{ fontWeight: 800, fontSize: '1rem', color: '#FFFFFF' }}>Owner Panel</div>
        <button onClick={logoutAdmin} style={{ color: '#94A3B8', background: 'transparent', border: 'none', cursor: 'pointer' }} title="Sign Out">
          <LogOut size={16} />
        </button>
      </div>

      {/* Collapsible Sidebar */}
      <aside
        className={`admin-sidebar ${isSidebarOpenMobile ? 'open-mobile' : ''}`}
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          backgroundColor: '#17243A',
          color: '#F1F5F9',
          overflowY: 'auto',
          borderRight: '1px solid #223452',
        }}
      >
        <div style={{ padding: '22px 18px 16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.68rem', backgroundColor: '#3867D6', color: '#FFFFFF', padding: '2px 7px', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.04em' }}>
              OWNER PORTAL
            </span>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '8px', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BrandIcon size={24} />
            <span>Partyfest Decoration</span>
          </div>
        </div>

        <nav className="admin-sidebar-nav" style={{ padding: '14px 10px' }}>
          <button
            onClick={() => { setActiveTab('dashboard'); setIsSidebarOpenMobile(false); }}
            className={`admin-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          >
            <LayoutDashboard size={17} />
            <span>Overview</span>
          </button>

          <button
            onClick={() => { setActiveTab('decorations'); setIsSidebarOpenMobile(false); }}
            className={`admin-nav-item ${activeTab === 'decorations' || activeTab === 'add-decoration' ? 'active' : ''}`}
          >
            <Package size={17} />
            <span>Decorations</span>
          </button>

          <button
            onClick={() => { setActiveTab('categories'); setIsSidebarOpenMobile(false); }}
            className={`admin-nav-item ${activeTab === 'categories' ? 'active' : ''}`}
          >
            <FolderTree size={17} />
            <span>Categories</span>
          </button>

          <button
            onClick={() => { setActiveTab('bookings'); setIsSidebarOpenMobile(false); }}
            className={`admin-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
          >
            <CalendarCheck size={17} />
            <span>Bookings ({inquiries.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('settings'); setIsSidebarOpenMobile(false); }}
            className={`admin-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          >
            <Settings size={17} />
            <span>Settings</span>
          </button>

          <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <Link
              to="/"
              target="_blank"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 14px',
                fontSize: '0.825rem',
                color: '#94A3B8',
                textDecoration: 'none',
              }}
            >
              <ExternalLink size={14} />
              <span>Public Website</span>
            </Link>

            <button
              onClick={logoutAdmin}
              className="admin-nav-item"
              style={{ color: '#EF4444' }}
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Admin Content Area */}
      <main className="admin-content" style={{ backgroundColor: '#F4F6FA', padding: '28px' }}>
        {/* =================================================================
            TAB 1: Dashboard Overview (Section 8 Compact Summary)
           ================================================================= */}
        {activeTab === 'dashboard' && (
          <div className="animate-fade-in">
            <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: 0, color: '#17243A' }}>Admin Overview</h1>
                <p style={{ color: '#68758A', fontSize: '0.875rem', margin: '4px 0 0 0' }}>
                  Summary of active inventory, category catalog, and customer bookings.
                </p>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: isDbConnected ? 'var(--color-success-bg)' : '#FEF3C7',
                  color: isDbConnected ? 'var(--color-success)' : '#92400E',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  border: isDbConnected ? '1px solid #BBF7D0' : '1px solid #FDE68A',
                }}
              >
                <ShieldCheck size={14} />
                <span>{isDbConnected ? 'Supabase Live Connected' : isSupabaseConfigured ? 'Supabase Configured' : 'Offline / Local Mode'}</span>
              </div>
            </div>

            {/* 4 Required Summary Metric Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              <div className="stat-card" style={{ borderLeft: '4px solid #3867D6' }}>
                <div>
                  <div className="stat-card-value" style={{ color: '#17243A' }}>{activeProductsCount}</div>
                  <div className="stat-card-label">Total Active Decorations</div>
                </div>
                <Package size={22} style={{ color: '#3867D6' }} />
              </div>

              <div className="stat-card" style={{ borderLeft: '4px solid #10B981' }}>
                <div>
                  <div className="stat-card-value" style={{ color: '#17243A' }}>{categories.length}</div>
                  <div className="stat-card-label">Total Categories</div>
                </div>
                <FolderTree size={22} style={{ color: '#10B981' }} />
              </div>

              <div className="stat-card" style={{ borderLeft: '4px solid #F59E0B' }}>
                <div>
                  <div className="stat-card-value" style={{ color: '#D97706' }}>{pendingBookingsCount}</div>
                  <div className="stat-card-label">Pending Bookings</div>
                </div>
                <AlertCircle size={22} style={{ color: '#F59E0B' }} />
              </div>

              <div className="stat-card" style={{ borderLeft: '4px solid #059669' }}>
                <div>
                  <div className="stat-card-value" style={{ color: '#059669' }}>{confirmedBookingsCount}</div>
                  <div className="stat-card-label">Confirmed Bookings</div>
                </div>
                <CheckCircle2 size={22} style={{ color: '#059669' }} />
              </div>
            </div>

            {/* Quick Actions & Recent Bookings */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
              {/* Quick Actions */}
              <div style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>Quick Actions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    onClick={() => setActiveTab('add-decoration')}
                    className="btn btn-primary"
                    style={{ justifyContent: 'flex-start', padding: '12px 18px' }}
                  >
                    <PlusCircle size={18} />
                    <span>Create New Decoration Design</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('decorations')}
                    className="btn btn-secondary"
                    style={{ justifyContent: 'flex-start', padding: '12px 18px' }}
                  >
                    <Package size={18} />
                    <span>Update Pricing & Replace Photos</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="btn btn-secondary"
                    style={{ justifyContent: 'flex-start', padding: '12px 18px' }}
                  >
                    <CalendarCheck size={18} />
                    <span>View & Confirm Pending Inquiries ({pendingBookingsCount})</span>
                  </button>
                </div>
              </div>

              {/* Revenue Pipeline */}
              <div style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>Pipeline Booking Value</h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', margin: 0 }}>
                    Estimated value of all recorded client inquiries.
                  </p>
                </div>

                <div style={{ padding: '20px 0' }}>
                  <div style={{ fontSize: '2.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)', color: 'var(--color-text-main)' }}>
                    {formatINR(totalPipelineRevenue)}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600 }}>
                    Active Indian Rupee pipeline across Delhi NCR
                  </span>
                </div>

                <Link
                  to="/"
                  target="_blank"
                  className="btn btn-sm btn-outline-gold"
                  style={{ justifyContent: 'center' }}
                >
                  <span>Open Storefront Preview</span>
                  <ExternalLink size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 2: Manage Decorations (Table, Search, Filters, CRUD)
           ================================================================= */}
        {activeTab === 'decorations' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>Manage Decorations</h1>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  Edit details, replace photos, toggle active availability, and archive items.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('add-decoration')}
                className="btn btn-primary"
                style={{ gap: '6px' }}
              >
                <PlusCircle size={16} />
                <span>Add Decoration</span>
              </button>
            </div>

            {/* Filter Controls Bar */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                padding: '16px 20px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '20px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '14px',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              {/* Search */}
              <div style={{ position: 'relative', minWidth: '240px', flex: 1 }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input
                  type="text"
                  placeholder="Search by title, tag, or theme..."
                  value={decorSearch}
                  onChange={(e) => { setDecorSearch(e.target.value); setCurrentPage(1); }}
                  className="form-control"
                  style={{ paddingLeft: '36px', paddingRight: '12px' }}
                />
              </div>

              {/* Category Filter */}
              <select
                value={decorCategoryFilter}
                onChange={(e) => { setDecorCategoryFilter(e.target.value); setCurrentPage(1); }}
                className="form-control form-select"
                style={{ width: 'auto', minWidth: '180px' }}
              >
                <option value="ALL">All Categories ({categories.length})</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                value={decorStatusFilter}
                onChange={(e) => { setDecorStatusFilter(e.target.value as any); setCurrentPage(1); }}
                className="form-control form-select"
                style={{ width: 'auto', minWidth: '140px' }}
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Only</option>
                <option value="INACTIVE">Inactive / Archived</option>
              </select>

              {/* Sort By */}
              <select
                value={decorSortBy}
                onChange={(e) => setDecorSortBy(e.target.value as any)}
                className="form-control form-select"
                style={{ width: 'auto', minWidth: '150px' }}
              >
                <option value="newest">Recently Updated</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="title">Alphabetical (A-Z)</option>
              </select>
            </div>

            {/* Decorations Table */}
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-bg-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                      <th style={{ padding: '14px 18px', width: '80px' }}>Photo</th>
                      <th style={{ padding: '14px 18px' }}>Decoration Name</th>
                      <th style={{ padding: '14px 18px' }}>Category</th>
                      <th style={{ padding: '14px 18px' }}>Price</th>
                      <th style={{ padding: '14px 18px' }}>Status</th>
                      <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                          No decoration products match your filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedProducts.map((p) => {
                        const isArchived = !!p.isArchived;
                        return (
                          <tr
                            key={p.id}
                            style={{
                              borderBottom: '1px solid var(--border-subtle)',
                              backgroundColor: isArchived ? '#FFF9F9' : 'transparent',
                            }}
                          >
                            {/* Thumbnail */}
                            <td style={{ padding: '12px 18px' }}>
                              <div
                                style={{
                                  width: '56px',
                                  height: '56px',
                                  borderRadius: 'var(--radius-sm)',
                                  overflow: 'hidden',
                                  backgroundColor: 'var(--color-bg-secondary)',
                                }}
                              >
                                <img
                                  src={p.primaryImage || '/images/hero-balloon.jpg'}
                                  alt={p.title}
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              </div>
                            </td>

                            {/* Name */}
                            <td style={{ padding: '12px 18px' }}>
                              <div style={{ fontWeight: 700, color: 'var(--color-text-main)' }}>{p.title}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                {p.galleryImages.length} {p.galleryImages.length === 1 ? 'photo' : 'photos'} • {p.setupTime}
                              </div>
                            </td>

                            {/* Category */}
                            <td style={{ padding: '12px 18px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--color-blush-600)', fontWeight: 600 }}>
                                {p.categoryName}
                              </span>
                            </td>

                            {/* Price */}
                            <td style={{ padding: '12px 18px' }}>
                              <div style={{ fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                                {formatINR(p.currentPrice)}
                              </div>
                              {p.originalPrice > p.currentPrice && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                                  {formatINR(p.originalPrice)}
                                </span>
                              )}
                            </td>

                            {/* Status Toggle */}
                            <td style={{ padding: '12px 18px' }}>
                              <button
                                onClick={() => {
                                  toggleProductStatus(p.id);
                                  showToast(`${p.title} status changed to ${!p.isActive ? 'Active' : 'Inactive'}.`);
                                }}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                }}
                                title="Click to toggle active availability"
                              >
                                {p.isActive && !isArchived ? (
                                  <span className="badge badge-success">
                                    <Eye size={12} /> Active
                                  </span>
                                ) : (
                                  <span className="badge" style={{ backgroundColor: '#64748B', color: '#FFFFFF' }}>
                                    <EyeOff size={12} /> {isArchived ? 'Archived' : 'Inactive'}
                                  </span>
                                )}
                              </button>
                            </td>

                            {/* Actions */}
                            <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '8px' }}>
                                <button
                                  onClick={() => setEditingProduct({ ...p })}
                                  className="btn btn-sm btn-secondary"
                                  style={{ padding: '6px 10px', gap: '4px' }}
                                  title="Edit decoration and photos"
                                >
                                  <Edit3 size={14} />
                                  <span>Edit</span>
                                </button>

                                <button
                                  onClick={() => setProductToDelete(p)}
                                  className="btn btn-sm"
                                  style={{
                                    padding: '6px 10px',
                                    color: 'var(--color-danger)',
                                    backgroundColor: 'var(--color-danger-bg)',
                                    border: '1px solid rgba(190, 18, 60, 0.2)',
                                  }}
                                  title="Delete or archive decoration"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div
                  style={{
                    padding: '16px 20px',
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
                    Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredProducts.length)} of {filteredProducts.length} decorations
                  </span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      disabled={currentPage === 1}
                      className="btn btn-sm btn-secondary"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span style={{ padding: '6px 12px', fontSize: '0.85rem', fontWeight: 700 }}>
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="btn btn-sm btn-secondary"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 3: Add Decoration (Create Form with Full Image Upload)
           ================================================================= */}
        {activeTab === 'add-decoration' && (
          <div className="animate-fade-in">
            <div style={{ marginBottom: '24px' }}>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>Add New Decoration</h1>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                Create a new balloon styling package with custom photography, pricing, and inclusions.
              </p>
            </div>

            <DecorationForm
              categories={categories}
              onSave={async (newProd) => {
                const res = await addProduct(newProd);
                if (!res.success) {
                  return res;
                }
                showToast(`Decoration "${newProd.title}" successfully published!`);
                setActiveTab('decorations');
                return { success: true };
              }}
              onCancel={() => setActiveTab('decorations')}
            />
          </div>
        )}

        {/* =================================================================
            TAB 4: Manage Categories
           ================================================================= */}
        {activeTab === 'categories' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>Manage Categories</h1>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  Organize themes and event categories across the storefront.
                </p>
              </div>

              <button
                onClick={() => setIsAddingCategory(true)}
                className="btn btn-primary"
                style={{ gap: '6px' }}
              >
                <PlusCircle size={16} />
                <span>Add Category</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {categories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id && !p.isArchived).length;
                return (
                  <div
                    key={cat.id}
                    className="card"
                    style={{ backgroundColor: '#FFFFFF', padding: '18px', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)' }}
                  >
                    <div style={{ height: '140px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: '12px' }}>
                      <img
                        src={cat.bannerImage || '/images/hero-balloon.jpg'}
                        alt={cat.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>{cat.name}</h3>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-blush-600)', fontWeight: 600 }}>
                          /{cat.slug} • {count} active designs
                        </span>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', margin: '8px 0 16px 0', minHeight: '40px' }}>
                      {cat.shortDescription}
                    </p>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
                      <button
                        onClick={() => setEditingCategory({ ...cat })}
                        className="btn btn-sm btn-secondary"
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => {
                          const res = deleteCategory(cat.id);
                          showToast(res.message, res.success ? 'success' : 'error');
                        }}
                        className="btn btn-sm"
                        style={{ color: 'var(--color-danger)', backgroundColor: 'var(--color-danger-bg)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add Category Modal */}
            {isAddingCategory && (
              <div className="cart-overlay" style={{ alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ backgroundColor: '#FFFFFF', padding: '32px', borderRadius: 'var(--radius-xl)', maxWidth: '480px', width: '100%', margin: '20px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>Add Event Category</h3>
                  <div className="form-group">
                    <label className="form-label">Category Name:</label>
                    <input
                      type="text"
                      value={newCategoryData.name}
                      onChange={(e) => setNewCategoryData({ ...newCategoryData, name: e.target.value })}
                      className="form-control"
                      placeholder="e.g. Graduation & Milestones"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Short Description:</label>
                    <textarea
                      value={newCategoryData.shortDescription}
                      onChange={(e) => setNewCategoryData({ ...newCategoryData, shortDescription: e.target.value })}
                      className="form-control"
                      rows={2}
                      placeholder="Brief customer summary..."
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Banner Image URL / Preset:</label>
                    <select
                      value={newCategoryData.bannerImage}
                      onChange={(e) => setNewCategoryData({ ...newCategoryData, bannerImage: e.target.value })}
                      className="form-control form-select"
                    >
                      {STUDIO_GALLERY_PRESETS.map((p) => (
                        <option key={p.url} value={p.url}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                    <button onClick={() => setIsAddingCategory(false)} className="btn btn-secondary">Cancel</button>
                    <button
                      onClick={() => {
                        if (!newCategoryData.name) {
                          showToast('Category name is required', 'error');
                          return;
                        }
                        const slug = newCategoryData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                        const newCat: Category = {
                          id: `cat-${Date.now()}`,
                          slug,
                          name: newCategoryData.name,
                          shortDescription: newCategoryData.shortDescription || '',
                          description: newCategoryData.shortDescription || '',
                          bannerImage: newCategoryData.bannerImage || '/images/birthday-decor.jpg',
                          iconName: 'Sparkles',
                          productCount: 0,
                          metaTitle: `${newCategoryData.name} Balloon Decoration`,
                          metaDescription: `Book premium ${newCategoryData.name} balloon decoration setups.`,
                        };
                        addCategory(newCat);
                        setIsAddingCategory(false);
                        showToast(`Category "${newCat.name}" added successfully!`);
                      }}
                      className="btn btn-primary"
                    >
                      Save Category
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Edit Category Modal */}
            {editingCategory && (
              <div className="cart-overlay" style={{ alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ backgroundColor: '#FFFFFF', padding: '32px', borderRadius: 'var(--radius-xl)', maxWidth: '480px', width: '100%', margin: '20px' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px' }}>Edit Category: {editingCategory.name}</h3>
                  <div className="form-group">
                    <label className="form-label">Category Name:</label>
                    <input
                      type="text"
                      value={editingCategory.name}
                      onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                      className="form-control"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Short Description:</label>
                    <textarea
                      value={editingCategory.shortDescription}
                      onChange={(e) => setEditingCategory({ ...editingCategory, shortDescription: e.target.value })}
                      className="form-control"
                      rows={3}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                    <button onClick={() => setEditingCategory(null)} className="btn btn-secondary">Cancel</button>
                    <button
                      onClick={() => {
                        updateCategory(editingCategory);
                        setEditingCategory(null);
                        showToast('Category updated successfully!');
                      }}
                      className="btn btn-primary"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            TAB 5: Manage Bookings & Inquiries
           ================================================================= */}
        {activeTab === 'bookings' && (
          <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>Client Bookings & Inquiries</h1>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                  Review incoming decoration requests, update decorator assignment status, and contact clients via WhatsApp.
                </p>
              </div>

              <button
                onClick={async () => {
                  setIsRefreshingBookings(true);
                  try {
                    await refreshInquiries();
                    showToast('Bookings synced from database!');
                  } catch {
                    showToast('Could not sync bookings from database.', 'error');
                  } finally {
                    setIsRefreshingBookings(false);
                  }
                }}
                disabled={isRefreshingBookings}
                className="btn btn-secondary"
                style={{ gap: '8px', padding: '10px 18px' }}
              >
                <RefreshCw size={15} className={isRefreshingBookings ? 'animate-spin' : ''} />
                <span>{isRefreshingBookings ? 'Syncing...' : 'Sync Database Bookings'}</span>
              </button>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--color-bg-secondary)', borderBottom: '1px solid var(--border-subtle)' }}>
                      <th style={{ padding: '14px 18px' }}>Ref ID & Date</th>
                      <th style={{ padding: '14px 18px' }}>Client Info</th>
                      <th style={{ padding: '14px 18px' }}>Decoration Theme</th>
                      <th style={{ padding: '14px 18px' }}>Slot & Area</th>
                      <th style={{ padding: '14px 18px' }}>Status</th>
                      <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                          No inquiries found.
                        </td>
                      </tr>
                    ) : (
                      inquiries.map((inq) => (
                        <tr key={inq.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: 800, color: 'var(--color-text-main)' }}>{inq.id}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                              Event: {inq.eventDate}
                            </div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: 700 }}>{inq.customerName}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{inq.customerPhone}</div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontWeight: 600 }}>{inq.productTitle}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                              Amount: {formatINR(inq.totalEstimatedAmount)}
                            </div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontSize: '0.825rem', fontWeight: 600 }}>{inq.serviceAreaName} ({inq.pinCode})</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{inq.timeSlot}</div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <span
                              className={`badge ${
                                inq.status === 'CONFIRMED' || inq.status === 'COMPLETED'
                                  ? 'badge-success'
                                  : inq.status === 'PENDING_CONFIRMATION'
                                  ? 'badge-blush'
                                  : 'badge-gold'
                              }`}
                            >
                              {inq.status}
                            </span>
                          </td>
                          <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <a
  href={getCustomerWhatsAppUrl(inq.customerPhone, inq.id)}
  target="_blank"
  rel="noopener noreferrer"
  className="btn btn-sm btn-whatsapp"
  style={{ padding: '6px 10px' }}
  title="Chat with customer on WhatsApp"
  aria-label="Chat with customer on WhatsApp"
>
  <MessageCircle size={14} />
</a>
                              <button
                                onClick={() => {
                                  setSelectedInquiryForEdit(inq.id);
                                  setInquiryNewStatus(inq.status);
                                  setInquiryStatusNote(inq.statusNote || '');
                                  }}
                                className="btn btn-sm btn-secondary"
                                style={{ padding: '6px 10px' }}
                              >
                                <span>Status</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Status Update Modal */}
            {selectedInquiryForEdit && (
              <div className="cart-overlay" style={{ alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ backgroundColor: '#FFFFFF', padding: '32px', borderRadius: 'var(--radius-xl)', maxWidth: '440px', width: '100%', margin: '20px' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px' }}>
                    Update Status: {selectedInquiryForEdit}
                  </h3>
                  <div className="form-group">
                    <label className="form-label">Booking Status:</label>
                    <select
                      value={inquiryNewStatus}
                      onChange={(e) => setInquiryNewStatus(e.target.value as BookingStatus)}
                      className="form-control form-select"
                    >
                      <option value="PENDING_CONFIRMATION">Pending Confirmation</option>
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="SETUP_IN_PROGRESS">Setup in Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Coordinator Note for Client:</label>
                    <textarea
                      value={inquiryStatusNote}
                      onChange={(e) => setInquiryStatusNote(e.target.value)}
                      rows={3}
                      className="form-control"
                      placeholder="e.g. Decorator Team 1 scheduled to arrive at 3:00 PM."
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                    <button onClick={() => setSelectedInquiryForEdit(null)} className="btn btn-secondary">Cancel</button>
                    <button
                      onClick={async () => {
  if (!selectedInquiryForEdit) return;

  try {
    await updateInquiryStatus(
      selectedInquiryForEdit,
      inquiryNewStatus,
      inquiryStatusNote
    );

    showToast(
      `Inquiry ${selectedInquiryForEdit} status updated!`,
      'success'
    );

    setSelectedInquiryForEdit(null);

  } catch (err: any) {
    showToast(
      err?.message || 'Failed to update booking status.',
      'error'
    );
  }
}}
                      className="btn btn-primary"
                    >
                      Save Status
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* =================================================================
            TAB 6: Website Settings
           ================================================================= */}
        {activeTab === 'settings' && (
          <div className="animate-fade-in" style={{ maxWidth: '720px' }}>
            <div style={{ marginBottom: '24px' }}>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, margin: 0 }}>Website Settings</h1>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                Configure contact information, service lead times, and announcement banner.
              </p>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', padding: '28px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateBusinessSettings(settingsForm);
                  showToast('Studio settings saved successfully!');
                }}
              >
                <div className="form-group">
                  <label className="form-label">Studio Business Name:</label>
                  <input
                    type="text"
                    value={settingsForm.businessName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, businessName: e.target.value })}
                    className="form-control"
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Customer Phone:</label>
                    <input
                      type="text"
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="form-control"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">WhatsApp Number (e.g. +91 97119 52156):</label>
                    <input
                      type="text"
                      value={settingsForm.whatsapp}
                      onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                      className="form-control"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address:</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Registered Studio Address:</label>
                  <textarea
                    value={settingsForm.registeredAddress}
                    onChange={(e) => setSettingsForm({ ...settingsForm, registeredAddress: e.target.value })}
                    className="form-control"
                    rows={2}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Announcement Top Banner Notice:</label>
                  <input
                    type="text"
                    value={settingsForm.announcementNotice || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, announcementNotice: e.target.value })}
                    className="form-control"
                    placeholder="✨ Flat 10% OFF on all Birthday & Anniversary Packages!..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                  <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                    <span>Save Studio Settings</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* =================================================================
          MODAL: Edit Decoration & Photos
         ================================================================= */}
      {editingProduct && (
        <div className="cart-overlay" style={{ alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: '40px 20px' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              maxWidth: '780px',
              width: '100%',
              padding: '32px',
              boxShadow: 'var(--shadow-xl)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '14px' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>Edit Decoration: {editingProduct.title}</h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>ID: {editingProduct.id}</span>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}
              >
                <X size={22} />
              </button>
            </div>

            <DecorationForm
              initialProduct={editingProduct}
              categories={categories}
              onSave={async (updated) => {
                const res = await updateProduct(updated);
                if (!res.success) {
                  return res;
                }
                setEditingProduct(null);
                showToast(`Decoration "${updated.title}" and photos saved!`);
                return { success: true };
              }}
              onCancel={() => setEditingProduct(null)}
            />
          </div>
        </div>
      )}

      {/* =================================================================
          MODAL: Delete / Archive Confirmation Dialog
         ================================================================= */}
      {productToDelete && (
        <div className="cart-overlay" style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 'var(--radius-xl)',
              maxWidth: '460px',
              width: '100%',
              padding: '32px',
              margin: '20px',
              boxShadow: 'var(--shadow-xl)',
            }}
          >
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-danger-bg)',
                color: 'var(--color-danger)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}
            >
              <Trash2 size={24} />
            </div>

            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px' }}>
              Delete Decoration?
            </h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '16px' }}>
              Are you sure you want to delete <strong>{productToDelete.title}</strong>?
            </p>

            {inquiries.some((i) => i.productId === productToDelete.id) ? (
              <div
                style={{
                  backgroundColor: 'var(--color-gold-50)',
                  border: '1px solid var(--color-gold-200)',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8rem',
                  color: 'var(--color-gold-700)',
                  marginBottom: '20px',
                }}
              >
                <strong>Booking Protection Active:</strong> This decoration is linked to client inquiries. To protect booking history, it will be safely archived and hidden from the public catalog rather than hard-deleted.
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: 'var(--color-danger-bg)',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.8rem',
                  color: 'var(--color-danger)',
                  marginBottom: '20px',
                }}
              >
                This item has no past bookings and will be permanently removed.
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button onClick={() => setProductToDelete(null)} className="btn btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="btn"
                style={{ backgroundColor: 'var(--color-danger)', color: '#FFFFFF' }}
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete / Archive'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 991px) {
          .admin-sidebar {
            position: fixed !important;
            left: 0;
            top: 60px;
            bottom: 0;
            z-index: 500;
            transform: translateX(-100%);
            box-shadow: 10px 0 30px rgba(0,0,0,0.15);
          }
          .admin-sidebar.open-mobile {
            transform: translateX(0);
          }
          .admin-content {
            padding: 20px 16px;
          }
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// DECORATION FORM COMPONENT (With Multi-Image Drag & Drop, Gallery, and CRUD)
// ============================================================================
interface DecorationFormProps {
  initialProduct?: Product;
  categories: Category[];
  onSave: (product: Product) => Promise<{ success: boolean; error?: string }> | void;
  onCancel: () => void;
}

const DecorationForm: React.FC<DecorationFormProps> = ({
  initialProduct,
  categories,
  onSave,
  onCancel,
}) => {
  const isEditing = !!initialProduct;

  const [title, setTitle] = useState(initialProduct?.title || '');
  const [categoryId, setCategoryId] = useState(initialProduct?.categoryId || categories[0]?.id || '');
  const [currentPrice, setCurrentPrice] = useState(initialProduct?.currentPrice || 3999);
  const [originalPrice, setOriginalPrice] = useState(initialProduct?.originalPrice || 4999);
  const [shortDescription, setShortDescription] = useState(initialProduct?.shortDescription || '');
  const [fullDescription, setFullDescription] = useState(initialProduct?.fullDescription || '');
  const [setupTime, setSetupTime] = useState(initialProduct?.setupTime || '2.5 Hours');
  const [balloonCount, setBalloonCount] = useState(initialProduct?.specifications?.balloonCount || '150 - 180 balloons');
  const [isActive, setIsActive] = useState(initialProduct ? initialProduct.isActive : true);
  const [imageAltText, setImageAltText] = useState(initialProduct?.imageAltText || '');

  // Submission & Loading State
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Inclusions state
  const [inclusions, setInclusions] = useState<string[]>(
    initialProduct?.inclusions || [
      'Circular 8ft metal ring stand with sequin backdrop',
      '150+ Organic chrome and pastel latex balloons',
      'Warm LED Neon script sign on rental',
      'Professional on-site setup and dismantling',
    ]
  );
  const [newInclusionInput, setNewInclusionInput] = useState('');

  // Image Gallery State
  const [primaryImage, setPrimaryImage] = useState<string>(
    initialProduct?.primaryImage || '/images/hero-balloon.jpg'
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(
    initialProduct?.galleryImages || ['/images/hero-balloon.jpg', '/images/birthday-decor.jpg']
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Add inclusion
  const handleAddInclusion = () => {
    if (newInclusionInput.trim()) {
      setInclusions([...inclusions, newInclusionInput.trim()]);
      setNewInclusionInput('');
    }
  };

  // Remove inclusion
  const handleRemoveInclusion = (idx: number) => {
    setInclusions(inclusions.filter((_, i) => i !== idx));
  };

  // File Upload Handler
  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    setUploadError(null);

    try {
      const uploadPromises = Array.from(files).map((f) => uploadImageFile(f));
      const urls = await Promise.all(uploadPromises);

      // Append to gallery
      const updatedGallery = [...galleryImages, ...urls];
      setGalleryImages(updatedGallery);
      if (!primaryImage || primaryImage === '/images/hero-balloon.jpg') {
        setPrimaryImage(urls[0]);
      }
    } catch (err: any) {
      setUploadError(err.message || 'Image upload failed. Ensure image is under 5MB (JPEG, PNG, or WebP).');
    } finally {
      setIsUploading(false);
    }
  };

  // Drag and drop events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  // Gallery reorder & remove actions
  const handleSetPrimary = (url: string) => {
    setPrimaryImage(url);
  };

  const handleRemoveGalleryImage = (idx: number) => {
    const removedUrl = galleryImages[idx];
    const newGallery = galleryImages.filter((_, i) => i !== idx);
    setGalleryImages(newGallery);
    if (primaryImage === removedUrl) {
      setPrimaryImage(newGallery[0] || '/images/hero-balloon.jpg');
    }
  };

  const handleMoveImage = (idx: number, direction: 'left' | 'right') => {
    const targetIdx = direction === 'left' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= galleryImages.length) return;
    const copy = [...galleryImages];
    const temp = copy[idx];
    copy[idx] = copy[targetIdx];
    copy[targetIdx] = temp;
    setGalleryImages(copy);
  };

  // Submit Handler with Async Database Guarantee and Error Preservation
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);

    if (!title.trim()) {
      setSaveError('Decoration title is required.');
      return;
    }

    const cur = Number(currentPrice);
    if (isNaN(cur) || cur <= 0) {
      setSaveError('Please enter a valid price greater than ₹0.');
      return;
    }

    const orig = Number(originalPrice) || cur;
    const selectedCat = categories.find((c) => c.id === categoryId) || categories[0] || {
      id: 'cat-birthday',
      slug: 'birthday-decoration',
      name: 'Birthday Decoration',
    };

    const discount = orig > cur
      ? Math.round(((orig - cur) / orig) * 100)
      : 0;

    const baseSlug = (title || 'decor').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const slug = initialProduct?.slug || `${baseSlug || 'decor'}-${Date.now().toString().slice(-4)}`;

    const finalProduct: Product = {
      id: initialProduct?.id || `prod-${Date.now()}`,
      slug,
      title: title.trim(),
      shortDescription: shortDescription.trim() || title.trim(),
      fullDescription: fullDescription.trim() || shortDescription.trim() || title.trim(),
      categoryId: selectedCat.id,
      categorySlug: selectedCat.slug,
      categoryName: selectedCat.name,
      currentPrice: cur,
      originalPrice: orig,
      discountPercent: discount,
      isCustomizable: true,
      isPopular: initialProduct?.isPopular || false,
      isBestseller: initialProduct?.isBestseller || false,
      primaryImage: primaryImage || '/images/hero-balloon.jpg',
      galleryImages: galleryImages.length > 0 ? galleryImages : [primaryImage || '/images/hero-balloon.jpg'],
      inclusions: inclusions || [],
      specifications: {
        balloonCount,
        setupTime,
        materials: 'Biodegradable metallic latex & durable foil',
        backdropSize: '8ft x 8ft frame',
        lightingIncluded: 'LED Neon Script rental included',
      },
      setupTime: setupTime || '2.5 Hours',
      balloonColors: ['Metallic Gold', 'Champagne', 'Blush Pink'],
      serviceAreas: ['Delhi', 'Noida', 'Gurugram', 'Ghaziabad', 'Faridabad'],
      tags: [selectedCat.name, 'Balloon Decoration', 'Partyfest'],
      rating: initialProduct?.rating || 5.0,
      reviewsCount: initialProduct?.reviewsCount || 1,
      isActive,
      imageAltText: imageAltText || title,
      updatedAt: new Date().toISOString(),
    };

    setIsSaving(true);
    try {
      const res = await onSave(finalProduct);
      if (res && !res.success) {
        setSaveError(res.error || 'Failed to save decoration. Please verify your connection.');
      }
    } catch (err: any) {
      setSaveError(err?.message || 'An error occurred while publishing the decoration.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ backgroundColor: '#FFFFFF', padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
      {/* Save Error Banner (Preserves form inputs) */}
      {saveError && (
        <div
          style={{
            padding: '14px 18px',
            backgroundColor: 'var(--color-danger-bg)',
            border: '1px solid rgba(190, 18, 60, 0.3)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-danger)',
            fontSize: '0.9rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <AlertCircle size={20} style={{ flexShrink: 0 }} />
          <div>
            <strong>Unable to publish decoration:</strong> {saveError}
          </div>
        </div>
      )}
      {/* Basic Info */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        <div className="form-group">
          <label className="form-label">Decoration Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="form-control"
            placeholder="e.g. Royal Gold Sequin Birthday Ring Backdrop"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Event Category *</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="form-control form-select"
            required
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pricing Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div className="form-group">
          <label className="form-label">Selling Price (₹ INR) *</label>
          <input
            type="number"
            value={currentPrice}
            onChange={(e) => setCurrentPrice(Number(e.target.value))}
            className="form-control"
            min="100"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Original Price (₹ INR)</label>
          <input
            type="number"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(Number(e.target.value))}
            className="form-control"
            min="100"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Setup Time Duration</label>
          <input
            type="text"
            value={setupTime}
            onChange={(e) => setSetupTime(e.target.value)}
            className="form-control"
            placeholder="e.g. 2.5 Hours"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Balloon Count</label>
          <input
            type="text"
            value={balloonCount}
            onChange={(e) => setBalloonCount(e.target.value)}
            className="form-control"
            placeholder="e.g. 150 - 180 balloons"
          />
        </div>
      </div>

      {/* Descriptions */}
      <div className="form-group">
        <label className="form-label">Short Summary (Displayed on cards):</label>
        <textarea
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          className="form-control"
          rows={2}
          placeholder="Brief customer-friendly overview of setup materials and theme..."
        />
      </div>

      <div className="form-group">
        <label className="form-label">Full Description (Displayed on detail page):</label>
        <textarea
          value={fullDescription}
          onChange={(e) => setFullDescription(e.target.value)}
          className="form-control"
          rows={3}
          placeholder="Detailed description of ring dimensions, balloon styling, and prop features..."
        />
      </div>

      {/* =================================================================
          PHOTO & IMAGE MANAGEMENT SECTION
         ================================================================= */}
      <div style={{ marginTop: '28px', marginBottom: '28px', borderTop: '2px solid var(--border-subtle)', paddingTop: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ImageIcon size={20} style={{ color: 'var(--color-blush-600)' }} />
              <span>Decoration Photography & Image Gallery</span>
            </h3>
            <p style={{ fontSize: '0.825rem', color: 'var(--color-text-secondary)', margin: '4px 0 0 0' }}>
              Upload new photos, replace existing ones, reorder, or choose from studio catalog presets.
            </p>
          </div>
        </div>

        {uploadError && (
          <div style={{ padding: '10px 14px', backgroundColor: 'var(--color-danger-bg)', color: 'var(--color-danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '16px' }}>
            {uploadError}
          </div>
        )}

        {/* Drag and Drop Upload Area */}
        <div
          className={`image-dropzone ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => document.getElementById('decor-image-file-input')?.click()}
          style={{ marginBottom: '20px' }}
        >
          <input
            id="decor-image-file-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            style={{ display: 'none' }}
            onChange={(e) => handleFileUpload(e.target.files)}
          />

          <UploadCloud size={36} style={{ color: 'var(--color-blush-600)', margin: '0 auto 10px' }} />
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-text-main)' }}>
            {isUploading ? 'Uploading & Processing Image...' : 'Click to Upload or Drag and Drop Photo Here'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
            Supports high-resolution JPEG, PNG, or WebP up to 5.0 MB
          </div>
        </div>

        {/* Fast Studio Presets Picker */}
        <div style={{ backgroundColor: 'var(--color-bg-secondary)', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: '20px' }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
            Studio Catalog Photography Presets (Quick Add):
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {STUDIO_GALLERY_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  if (!galleryImages.includes(preset.url)) {
                    setGalleryImages([...galleryImages, preset.url]);
                  }
                  if (!primaryImage) setPrimaryImage(preset.url);
                }}
                className="btn btn-sm btn-secondary"
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                + {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Gallery Previews */}
        <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '12px' }}>
          Current Gallery Images ({galleryImages.length}):
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '14px' }}>
          {galleryImages.map((imgUrl, idx) => {
            const isMain = primaryImage === imgUrl;
            return (
              <div
                key={idx}
                style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  border: isMain ? '2px solid var(--color-gold-500)' : '1px solid var(--border-subtle)',
                  backgroundColor: '#FFFFFF',
                  boxShadow: isMain ? 'var(--shadow-gold)' : 'var(--shadow-sm)',
                }}
              >
                <div style={{ height: '110px', overflow: 'hidden' }}>
                  <img
                    src={imgUrl}
                    alt={`Preview ${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {isMain && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '6px',
                      left: '6px',
                      backgroundColor: 'var(--color-gold-500)',
                      color: '#FFFFFF',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: 'var(--radius-pill)',
                    }}
                  >
                    Main Image
                  </div>
                )}

                <div style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px', backgroundColor: '#FFFFFF' }}>
                  {!isMain && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(imgUrl)}
                      className="btn btn-sm btn-secondary"
                      style={{ fontSize: '0.7rem', padding: '2px 6px', width: '100%', justifyContent: 'center' }}
                    >
                      <Star size={11} />
                      <span>Set as Main</span>
                    </button>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '4px' }}>
                    <button
                      type="button"
                      onClick={() => handleMoveImage(idx, 'left')}
                      disabled={idx === 0}
                      style={{ background: '#F1F5F9', border: 'none', padding: '3px 6px', borderRadius: '4px', cursor: 'pointer' }}
                      title="Move Left"
                    >
                      <MoveLeft size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveImage(idx, 'right')}
                      disabled={idx === galleryImages.length - 1}
                      style={{ background: '#F1F5F9', border: 'none', padding: '3px 6px', borderRadius: '4px', cursor: 'pointer' }}
                      title="Move Right"
                    >
                      <MoveRight size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryImage(idx)}
                      style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)', border: 'none', padding: '3px 6px', borderRadius: '4px', cursor: 'pointer' }}
                      title="Remove Image"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Alt text */}
        <div className="form-group" style={{ marginTop: '16px' }}>
          <label className="form-label">SEO Image Alt Text (Optional):</label>
          <input
            type="text"
            value={imageAltText}
            onChange={(e) => setImageAltText(e.target.value)}
            className="form-control"
            placeholder="e.g. Luxury gold circular ring balloon setup with neon sign for birthday party"
          />
        </div>
      </div>

      {/* Inclusions Manager */}
      <div style={{ marginBottom: '24px', borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
        <label className="form-label">Package Inclusions (Items included in setup labor & materials):</label>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
          <input
            type="text"
            value={newInclusionInput}
            onChange={(e) => setNewInclusionInput(e.target.value)}
            className="form-control"
            placeholder="e.g. 2 Cylindrical cake pedestals & floor balloon clusters"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddInclusion();
              }
            }}
          />
          <button
            type="button"
            onClick={handleAddInclusion}
            className="btn btn-secondary"
            style={{ flexShrink: 0 }}
          >
            Add Item
          </button>
        </div>

        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {inclusions.map((item, idx) => (
            <li
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 14px',
                backgroundColor: 'var(--color-bg-primary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
              }}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => handleRemoveInclusion(idx)}
                style={{ background: 'transparent', border: 'none', color: 'var(--color-danger)', cursor: 'pointer' }}
                title="Remove Inclusion"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Status Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px' }}>
        <input
          type="checkbox"
          id="product-is-active"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          style={{ width: '18px', height: '18px', accentColor: 'var(--color-blush-600)' }}
        />
        <label htmlFor="product-is-active" style={{ fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>
          Active & Available for Customer Booking on Website
        </label>
      </div>

      {/* Form Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '20px' }}>
        <button type="button" onClick={onCancel} className="btn btn-secondary" style={{ padding: '12px 22px' }} disabled={isSaving}>
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ padding: '12px 28px', gap: '8px', minWidth: '160px' }}
          disabled={isSaving || isUploading}
        >
          {isSaving ? (
            <>
              <RefreshCw size={16} className="animate-spin" />
              <span>Publishing to Database...</span>
            </>
          ) : (
            <span>{isEditing ? 'Save Changes & Update Photos' : 'Publish Decoration'}</span>
          )}
        </button>
      </div>
    </form>
  );
};

export const AdminDashboardPage: React.FC = () => {
  return (
    <ErrorBoundary
      fallbackTitle="Admin Portal Recovery"
      fallbackMessage="An unexpected issue occurred while rendering the admin portal. Your saved decorations, categories, and database records remain safe."
    >
      <AdminDashboardContent />
    </ErrorBoundary>
  );
};

export default AdminDashboardPage;
