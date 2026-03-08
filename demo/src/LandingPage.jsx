import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * WaforaAI Landing Page - Premium Edition
 * 
 * Features:
 * - Fully responsive (mobile-first design)
 * - Real logo integration with glow effects
 * - Smooth scroll-triggered animations
 * - Particle background system
 * - Glassmorphism with depth
 * - Professional typography scale
 */

function LandingPage() {
  const navigate = useNavigate();
  const [isLoaded, setIsLoaded] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef(null);

  // Entrance animation
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Scroll parallax effect
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Features data
  const features = [
    {
      icon: "⚡",
      title: "Lightning Fast",
      desc: "Phi-2 optimized for instant responses. No lag, no waiting.",
      gradient: "from-yellow-400 to-orange-500"
    },
    {
      icon: "🔒",
      title: "100% Private",
      desc: "Everything runs locally. Your data never leaves your machine.",
      gradient: "from-emerald-400 to-teal-500"
    },
    {
      icon: "💻",
      title: "Code Expert",
      desc: "Trained on millions of code repositories. Debug, create, optimize.",
      gradient: "from-blue-400 to-indigo-500"
    },
    {
      icon: "🧠",
      title: "Always Learning",
      desc: "Context-aware conversations that remember what matters.",
      gradient: "from-purple-400 to-pink-500"
    }
  ];

  // Stats for credibility
  const stats = [
    { value: "2.7B", label: "Parameters" },
    { value: "0ms", label: "Latency" },
    { value: "100%", label: "Private" },
    { value: "∞", label: "Possibilities" }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#020617',
      color: '#ffffff',
      fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
      overflowX: 'hidden',
      position: 'relative',
      width: '205%',
    }}>
      {/* Dynamic Background */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `
          radial-gradient(ellipse 80% 50% at 50% -20%, rgba(79, 70, 229, 0.15), transparent),
          radial-gradient(ellipse 60% 40% at 80% 80%, rgba(59, 130, 246, 0.1), transparent),
          radial-gradient(ellipse 50% 30% at 20% 60%, rgba(139, 92, 246, 0.08), transparent)
        `,
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Animated Grid */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `
          linear-gradient(rgba(79, 70, 229, 0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(79, 70, 229, 0.03) 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        maskImage: 'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)',
        pointerEvents: 'none',
        zIndex: 0,
        transform: `translateY(${scrollY * 0.1}px)`
      }} />

      {/* Floating Particles */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          style={{
            position: 'fixed',
            width: `${4 + i * 2}px`,
            height: `${4 + i * 2}px`,
            background: 'rgba(79, 70, 229, 0.4)',
            borderRadius: '50%',
            filter: 'blur(1px)',
            left: `${15 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            animation: `float ${8 + i * 2}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      ))}

      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 1.5rem',
        background: scrollY > 50 ? 'rgba(2, 6, 23, 0.8)' : 'transparent',
        backdropFilter: scrollY > 50 ? 'blur(20px)' : 'none',
        borderBottom: scrollY > 50 ? '1px solid rgba(79, 70, 229, 0.2)' : 'none',
        transition: 'all 0.3s ease',
        zIndex: 100,
        '@media (min-width: 768px)': {
          padding: '1.5rem 3rem'
        }
      }}>
        {/* Logo */}
        <div 
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            cursor: 'pointer',
            opacity: isLoaded ? 1 : 0,
            transform: isLoaded ? 'translateX(0)' : 'translateX(-30px)',
            transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          <img 
            src="/wafora-logo.png" 
            alt="WaforaAI"
            style={{
              width: '40px',
              height: '40px',
              objectFit: 'contain',
              filter: 'drop-shadow(0 0 10px rgba(79, 70, 229, 0.5))',
              transition: 'transform 0.3s ease',
              borderRadius: '100%',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.1) rotate(5deg)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1) rotate(0deg)'}
          />
          <span style={{ color: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)', fontSize: '1.2rem', fontWeight: 'bold' }}>WaforaAI</span>
          <span style={{
            fontSize: '1.25rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #60a5fa, #4f46e5)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
            display: 'none',
            '@media (min-width: 640px)': {
              display: 'block'
            }
          }}>
            WaforaAI
          </span>
        </div>

        {/* Nav Links */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          '@media (min-width: 768px)': {
            gap: '2rem'
          }
        }}>
          {['Features', 'About'].map((item, idx) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              style={{
                color: '#94a3b8',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: 500,
                opacity: isLoaded ? 1 : 0,
                transform: isLoaded ? 'translateY(0)' : 'translateY(-10px)',
                transition: `all 0.6s ease ${0.1 + idx * 0.1}s`,
                display: 'none',
                ':hover': {
                  color: '#fff'
                },
                '@media (min-width: 640px)': {
                  display: 'block'
                }
              }}
            >
              {item}
            </a>
          ))}
          
          <button
            onClick={() => navigate('/chat')}
            style={{
              padding: '0.625rem 1.25rem',
              background: 'linear-gradient(135deg, #4f46e5, #3b82f6)',
              border: 'none',
              borderRadius: '9999px',
              color: '#fff',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? 'scale(1)' : 'scale(0.8)',
              transition: 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.3s',
              boxShadow: '0 4px 20px rgba(79, 70, 229, 0.4)',
              ':hover': {
                transform: 'scale(1.05)',
                boxShadow: '0 6px 30px rgba(79, 70, 229, 0.6)'
              }
            }}
          >
            Launch App
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section 
        ref={heroRef}
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '6rem 1.5rem 4rem',
          position: 'relative',
          zIndex: 10
        }}
      >
        {/* Main Logo Display */}
        <div style={{
          position: 'relative',
          marginBottom: '2rem',
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.9)',
          transition: 'all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s'
        }}>
          {/* Orbital Rings */}
          <div style={{
            position: 'absolute',
            inset: '-40px',
            border: '1px solid rgba(79, 70, 229, 0.2)',
            borderRadius: '50%',
            animation: 'spin 20s linear infinite'
          }} />
          <div style={{
            position: 'absolute',
            inset: '-60px',
            border: '1px solid rgba(59, 130, 246, 0.1)',
            borderRadius: '50%',
            animation: 'spin 30s linear infinite reverse'
          }} />

          {/* Glow Effect */}
          <div style={{
            position: 'absolute',
            inset: '-20px',
            background: 'radial-gradient(circle, rgba(79, 70, 229, 0.4) 0%, transparent 70%)',
            filter: 'blur(40px)',
            animation: 'pulse 4s ease-in-out infinite'
          }} />

          {/* Logo Image */}
          <img 
            src="/wafora-logo.png"
            alt="WaforaAI"
            style={{
              width: 'clamp(120px, 30vw, 200px)',
              height: 'auto',
              position: 'relative',
              zIndex: 10,
              filter: 'drop-shadow(0 0 30px rgba(79, 70, 229, 0.6))',
              transform: `translateY(${scrollY * 0.2}px)`,
              borderRadius: '100%',
            }}
          />
        </div>

        {/* Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.5rem 1rem',
          background: 'rgba(79, 70, 229, 0.1)',
          border: '1px solid rgba(79, 70, 229, 0.3)',
          borderRadius: '9999px',
          marginBottom: '1.5rem',
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.8s ease 0.4s'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            background: '#4f46e5',
            borderRadius: '50%',
            animation: 'pulse 2s infinite'
          }} />
          <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
            Powered by Phi-2
          </span>
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: 'clamp(2rem, 6vw, 4.5rem)',
          fontWeight: 800,
          textAlign: 'center',
          lineHeight: 1.1,
          margin: '0 0 1.5rem',
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.8s ease 0.5s',
          letterSpacing: '-0.02em'
        }}>
          <span style={{ color: '#fff' }}>Intelligence That</span>
          <br />
          <span style={{
            background: 'linear-gradient(135deg, #60a5fa 0%, #4f46e5 50%, #a855f7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            position: 'relative'
          }}>
            Stays With You
            <svg style={{
              position: 'absolute',
              bottom: '-10px',
              left: 0,
              width: '100%',
              height: '20px'
            }} viewBox="0 0 300 20" preserveAspectRatio="none">
              <path 
                d="M0,15 Q150,0 300,15" 
                stroke="url(#gradient)" 
                strokeWidth="3" 
                fill="none"
                opacity="0.6"
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>
          </span>
        </h1>

        {/* Subheadline */}
        <p style={{
          fontSize: 'clamp(1rem, 2vw, 1.25rem)',
          color: '#64748b',
          textAlign: 'center',
          maxWidth: '600px',
          margin: '0 0 2.5rem',
          lineHeight: 1.7,
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.8s ease 0.6s'
        }}>
          Experience the future of AI without compromising your privacy. 
          WaforaAI runs entirely on your machine — no cloud, no tracking, no limits.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          width: '100%',
          maxWidth: '400px',
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.8s ease 0.7s',
          '@media (min-width: 640px)': {
            flexDirection: 'row',
            maxWidth: 'none'
          }
        }}>
          <button
            onClick={() => navigate('/chat')}
            style={{
              flex: 1,
              padding: '1rem 2rem',
              background: 'linear-gradient(135deg, #4f46e5, #3b82f6)',
              border: 'none',
              borderRadius: '12px',
              color: '#fff',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 20px rgba(79, 70, 229, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
              transition: 'all 0.3s ease',
              position: 'relative',
              overflow: 'hidden',
              ':hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 30px rgba(79, 70, 229, 0.6)'
              }
            }}
          >
            <span style={{ position: 'relative', zIndex: 1 }}>Start Chatting</span>
            <div style={{
              position: 'absolute',
              top: 0,
              left: '-100%',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
              transition: 'left 0.5s',
              ':hover': {
                left: '100%'
              }
            }} />
          </button>
          
          <button
            style={{
              flex: 1,
              padding: '1rem 2rem',
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.3)',
              borderRadius: '12px',
              color: '#94a3b8',
              fontSize: '1rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              ':hover': {
                borderColor: '#4f46e5',
                color: '#fff',
                background: 'rgba(79, 70, 229, 0.1)'
              }
            }}
          >
            View on GitHub
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '1.5rem',
          marginTop: '4rem',
          maxWidth: '600px',
          width: '100%',
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0)' : 'translateY(30px)',
          transition: 'all 0.8s ease 0.8s',
          '@media (min-width: 640px)': {
            gridTemplateColumns: 'repeat(4, 1fr)'
          }
        }}>
          {stats.map((stat, idx) => (
            <div 
              key={idx}
              style={{
                textAlign: 'center',
                padding: '1rem',
                background: 'rgba(15, 23, 42, 0.5)',
                border: '1px solid rgba(79, 70, 229, 0.2)',
                borderRadius: '12px',
                backdropFilter: 'blur(10px)'
              }}
            >
              <div style={{
                fontSize: '1.5rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #60a5fa, #4f46e5)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '0.25rem'
              }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{
        padding: '6rem 1.5rem',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <div style={{
            textAlign: 'center',
            marginBottom: '4rem'
          }}>
            <h2 style={{
              fontSize: 'clamp(1.875rem, 4vw, 2.5rem)',
              fontWeight: 700,
              margin: '0 0 1rem'
            }}>
              Why Choose <span style={{ color: '#4f46e5' }}>WaforaAI</span>?
            </h2>
            <p style={{ color: '#64748b', maxWidth: '600px', margin: '0 auto' }}>
              Built for developers, by developers. Every feature designed with your workflow in mind.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            {features.map((feature, idx) => (
              <div
                key={idx}
                style={{
                  padding: '2rem',
                  background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(30, 41, 59, 0.5))',
                  border: '1px solid rgba(79, 70, 229, 0.2)',
                  borderRadius: '20px',
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.4s ease',
                  ':hover': {
                    transform: 'translateY(-5px)',
                    borderColor: 'rgba(79, 70, 229, 0.5)',
                    boxShadow: '0 20px 40px rgba(79, 70, 229, 0.2)'
                  }
                }}
              >
                {/* Gradient Top Border */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '2px',
                  background: `linear-gradient(90deg, transparent, ${feature.gradient.includes('yellow') ? '#fbbf24' : feature.gradient.includes('emerald') ? '#34d399' : feature.gradient.includes('blue') ? '#60a5fa' : '#a78bfa'}, transparent)`
                }} />

                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px',
                  background: `linear-gradient(135deg, ${feature.gradient.includes('yellow') ? 'rgba(251, 191, 36, 0.2)' : feature.gradient.includes('emerald') ? 'rgba(52, 211, 153, 0.2)' : feature.gradient.includes('blue') ? 'rgba(96, 165, 250, 0.2)' : 'rgba(167, 139, 250, 0.2)'})`,
                  border: `1px solid ${feature.gradient.includes('yellow') ? 'rgba(251, 191, 36, 0.3)' : feature.gradient.includes('emerald') ? 'rgba(52, 211, 153, 0.3)' : feature.gradient.includes('blue') ? 'rgba(96, 165, 250, 0.3)' : 'rgba(167, 139, 250, 0.3)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.75rem',
                  marginBottom: '1.5rem'
                }}>
                  {feature.icon}
                </div>

                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  margin: '0 0 0.75rem',
                  color: '#fff'
                }}>
                  {feature.title}
                </h3>
                
                <p style={{
                  color: '#64748b',
                  lineHeight: 1.6,
                  margin: 0
                }}>
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '6rem 1.5rem',
        textAlign: 'center',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          maxWidth: '800px',
          margin: '0 auto',
          padding: '4rem 2rem',
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.1), rgba(59, 130, 246, 0.05))',
          border: '1px solid rgba(79, 70, 229, 0.3)',
          borderRadius: '24px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Background Glow */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(79, 70, 229, 0.2) 0%, transparent 50%)',
            pointerEvents: 'none'
          }} />

          <h2 style={{
            fontSize: 'clamp(1.5rem, 4vw, 2.25rem)',
            fontWeight: 700,
            margin: '0 0 1rem',
            position: 'relative',
            zIndex: 1
          }}>
            Ready to Experience the Future?
          </h2>
          
          <p style={{
            color: '#94a3b8',
            margin: '0 0 2rem',
            position: 'relative',
            zIndex: 1
          }}>
            Join thousands of developers who trust WaforaAI for their daily workflow.
          </p>

          <button
            onClick={() => navigate('/chat')}
            style={{
              padding: '1rem 2.5rem',
              background: '#fff',
              color: '#4f46e5',
              border: 'none',
              borderRadius: '12px',
              fontSize: '1rem',
              fontWeight: 700,
              cursor: 'pointer',
              position: 'relative',
              zIndex: 1,
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
              ':hover': {
                transform: 'scale(1.05)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
              }
            }}
          >
            Get Started Free →
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '3rem 1.5rem',
        borderTop: '1px solid rgba(79, 70, 229, 0.1)',
        textAlign: 'center',
        color: '#475569',
        fontSize: '0.875rem',
        position: 'relative',
        zIndex: 10
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          marginBottom: '1rem'
        }}>
          <img 
            src="/wafora-logo.png" 
            alt="" 
            style={{ width: '30px', height: '30px', opacity: 0.8 }}
          />
          <span style={{ fontWeight: 800 }}>WaforaAI</span>
        </div>
        <p>© 2025 WaforaAI. Built with passion and Phi-2.</p>
      </footer>

      {/* Global Animations */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.1); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
      `}</style>
    </div>
  );
}

export default LandingPage;