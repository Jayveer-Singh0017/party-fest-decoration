import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, BUSINESS_CONFIG } from '../../config/businessConfig';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    products,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartItemCount,
  } = useApp();

  if (!isCartOpen) return null;

  // Resolve cart items with current product catalog
  const resolvedItems = cart.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    return {
      ...item,
      product,
    };
  });

  // Compose WhatsApp summary text for full cart checkout
  const handleWhatsAppCheckout = () => {
    const activeItems = resolvedItems.filter((i) => i.product && i.product.isActive && !i.product.isArchived);
    const lines = activeItems.map(
      (i, idx) => `${idx + 1}. ${i.product?.title} (Qty: ${i.quantity}) - ${formatINR((i.product?.currentPrice || i.unitPrice) * i.quantity)}`
    );
    const cartSummary = `*Partyfest Decoration Cart Order*\nTotal Items: ${cartItemCount}\nTotal Amount: ${formatINR(cartTotal)}\n\n*Items:*\n${lines.join('\n')}\n\nPlease confirm decorator availability for these celebration themes.`;

    const url = `https://wa.me/${BUSINESS_CONFIG.whatsapp}?text=${encodeURIComponent(cartSummary)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="cart-overlay" onClick={closeCart}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-blush-50)',
                color: 'var(--color-blush-600)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingBag size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>Celebration Cart</h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                {cartItemCount} {cartItemCount === 1 ? 'item' : 'items'} selected
              </span>
            </div>
          </div>

          <button
            onClick={closeCart}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '8px',
              borderRadius: '50%',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cart Item List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {resolvedItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 10px' }}>
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-secondary)',
                  color: 'var(--color-text-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                }}
              >
                <ShoppingBag size={32} />
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Your cart is empty</h4>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                Discover our signature balloon backdrops, neon rings, and cabana setups.
              </p>
              <Link
                to="/categories"
                onClick={closeCart}
                className="btn btn-primary"
                style={{ borderRadius: 'var(--radius-pill)', padding: '10px 24px' }}
              >
                <span>Explore Decorations</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {resolvedItems.map((item) => {
                const product = item.product;
                const isUnavailable = !product || !product.isActive || product.isArchived;
                const price = product ? product.currentPrice : item.unitPrice;

                return (
                  <div
                    key={item.productId}
                    style={{
                      display: 'flex',
                      gap: '14px',
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: isUnavailable ? '#FFF5F5' : '#FFFFFF',
                      position: 'relative',
                    }}
                  >
                    {/* Thumbnail */}
                    <div
                      style={{
                        width: '84px',
                        height: '84px',
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        backgroundColor: 'var(--color-bg-secondary)',
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={product?.primaryImage || '/images/hero-balloon.jpg'}
                        alt={product?.title || 'Decoration'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>

                    {/* Details */}
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '6px' }}>
                          <h4
                            style={{
                              fontSize: '0.95rem',
                              fontWeight: 700,
                              color: 'var(--color-text-main)',
                              margin: 0,
                              lineHeight: 1.3,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {product?.title || 'Custom Decoration Setup'}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--color-text-muted)',
                              cursor: 'pointer',
                              padding: '2px',
                            }}
                            title="Remove item"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        {product?.categoryName && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-blush-600)', fontWeight: 600 }}>
                            {product.categoryName}
                          </span>
                        )}

                        {isUnavailable && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-danger)', fontWeight: 600, marginTop: '2px' }}>
                            Currently unavailable or archived
                          </div>
                        )}
                      </div>

                      {/* Quantity & Price */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-pill)',
                            overflow: 'hidden',
                          }}
                        >
                          <button
                            onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                            style={{
                              background: '#FFFFFF',
                              border: 'none',
                              padding: '4px 8px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              color: 'var(--color-text-secondary)',
                            }}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span style={{ fontSize: '0.85rem', fontWeight: 700, minWidth: '22px', textAlign: 'center' }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                            style={{
                              background: '#FFFFFF',
                              border: 'none',
                              padding: '4px 8px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              color: 'var(--color-text-secondary)',
                            }}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                          {formatINR(price * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer with Subtotal & Actions */}
        {resolvedItems.length > 0 && (
          <div
            style={{
              padding: '20px 24px',
              borderTop: '1px solid var(--border-subtle)',
              backgroundColor: 'var(--color-bg-secondary)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>Estimated Setup Total:</span>
              <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-text-main)', fontFamily: 'var(--font-heading)' }}>
                {formatINR(cartTotal)}
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--color-success)', marginBottom: '16px' }}>
              <ShieldCheck size={14} />
              <span>Free on-site decorator setup included across Delhi NCR</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={handleWhatsAppCheckout}
                className="btn btn-whatsapp"
                style={{ width: '100%', padding: '13px', borderRadius: 'var(--radius-pill)', justifyContent: 'center' }}
              >
                <MessageCircle size={18} />
                <span>Confirm via WhatsApp ({formatINR(cartTotal)})</span>
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '4px' }}>
                <button
                  onClick={clearCart}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--color-text-muted)',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Clear Cart
                </button>
                <Link
                  to="/categories"
                  onClick={closeCart}
                  style={{ color: 'var(--color-blush-600)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <span>Continue Browsing</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
