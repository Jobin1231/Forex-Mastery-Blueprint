/* ══════════════════════════════════════════════════════
   FOREX MASTERY BLUEPRINT — Sales Page Script
   Razorpay Payment Integration
   ══════════════════════════════════════════════════════

   ⚙️  CONFIGURATION — Update these before going live:
   ─────────────────────────────────────────────────────
   RAZORPAY_KEY_ID  → Your Razorpay Key ID from Dashboard
   AMOUNT           → Price in paise (49900 = ₹499)
   MERCHANT_NAME    → Your business name
   MERCHANT_EMAIL   → Support email
   MERCHANT_PHONE   → Support phone (optional)

   How to get your Razorpay Key:
   1. Sign up at https://razorpay.com
   2. Dashboard → Settings → API Keys → Generate Key
   3. Copy the Key ID (starts with "rzp_test_" or "rzp_live_")
   ══════════════════════════════════════════════════════ */

const CONFIG = {
    RAZORPAY_KEY_ID: 'rzp_live_SkUV0mOG7Wkz3p',  // Live Key
    AMOUNT: 29900,          // 29900 paise = ₹299
    CURRENCY: 'INR',
    PRODUCT_NAME: 'Forex Mastery Blueprint',
    DESCRIPTION: 'Premium Edition — Complete Forex Trading Course',
    MERCHANT_NAME: 'Forex Mastery Blueprint',
    MERCHANT_EMAIL: 'support@forexmasteryblueprint.com',  // ← REPLACE THIS
    THEME_COLOR: '#d4a843',
};

/* ─── DOM Ready ─── */
document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initParticles();
    initCounters();
    initScrollAnimations();
    initMobileMenu();
    checkExistingAccess();
});

/* ─── Navbar scroll effect ─── */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
}

/* ─── Mobile menu ─── */
function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const links = document.getElementById('navLinks');
    if (!btn || !links) return;
    btn.addEventListener('click', () => {
        const open = links.style.display === 'flex';
        links.style.display = open ? 'none' : 'flex';
        links.style.flexDirection = 'column';
        links.style.position = 'absolute';
        links.style.top = '70px';
        links.style.left = '0';
        links.style.right = '0';
        links.style.background = 'rgba(10,14,23,0.98)';
        links.style.padding = '1.5rem 2rem';
        links.style.gap = '1.25rem';
        links.style.borderBottom = '1px solid rgba(255,255,255,0.06)';
        links.style.zIndex = '999';
    });
    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => { links.style.display = 'none'; });
    });
}

/* ─── Particles ─── */
function initParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;
    for (let i = 0; i < 25; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${40 + Math.random() * 60}%`;
        p.style.width = p.style.height = `${2 + Math.random() * 4}px`;
        p.style.setProperty('--dur', `${4 + Math.random() * 6}s`);
        p.style.setProperty('--del', `${Math.random() * 6}s`);
        container.appendChild(p);
    }
}

/* ─── Counter animation ─── */
function initCounters() {
    const counters = document.querySelectorAll('[data-target]');
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                animateCount(e.target, +e.target.dataset.target);
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.5 });
    counters.forEach(c => obs.observe(c));
}

function animateCount(el, target) {
    let current = 0;
    const step = target / 50;
    const timer = setInterval(() => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current) + (target > 10 ? '+' : '');
        if (current >= target) clearInterval(timer);
    }, 30);
}

/* ─── Scroll animations ─── */
function initScrollAnimations() {
    const els = document.querySelectorAll('.animate-in');
    const obs = new IntersectionObserver((entries) => {
        entries.forEach((e, i) => {
            if (e.isIntersecting) {
                setTimeout(() => e.target.classList.add('visible'), i * 80);
                obs.unobserve(e.target);
            }
        });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });
    els.forEach(el => obs.observe(el));
}

/* ─── Scroll to pricing ─── */
function scrollToPricing() {
    document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
}

/* ─── FAQ toggle ─── */
function toggleFaq(btn) {
    const item = btn.closest('.faq-item');
    const answer = item.querySelector('.faq-answer');
    const isOpen = item.classList.contains('open');

    // Close all
    document.querySelectorAll('.faq-item.open').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-answer').classList.remove('open');
    });

    if (!isOpen) {
        item.classList.add('open');
        answer.classList.add('open');
    }
}

/* ══════════════════════════════════════════════════════
   RAZORPAY PAYMENT FLOW
   ══════════════════════════════════════════════════════ */

function initiatePayment() {
    // Guard: check if key has been configured
    if (!CONFIG.RAZORPAY_KEY_ID || CONFIG.RAZORPAY_KEY_ID.includes('REPLACE_WITH_YOUR_KEY')) {
        alert('⚠️ Payment gateway not configured yet.');
        return;
    }

    // Guard: check if Razorpay SDK loaded
    if (typeof Razorpay === 'undefined') {
        alert('Payment gateway failed to load. Please check your internet connection and refresh the page.');
        return;
    }

    // Open premium checkout modal instead of prompt()
    document.getElementById('checkoutForm').reset();
    showModal('checkoutModal');
    setTimeout(() => document.getElementById('coName').focus(), 300);
}

/* ─── Checkout Form Submit ─── */
function submitCheckoutForm(e) {
    e.preventDefault();

    const name  = document.getElementById('coName').value.trim();
    const email = document.getElementById('coEmail').value.trim();
    const phone = document.getElementById('coPhone').value.trim();

    if (!name || !email || !phone) return;
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
        document.getElementById('coPhone').setCustomValidity('Enter a valid 10-digit Indian mobile number');
        document.getElementById('coPhone').reportValidity();
        return;
    }
    document.getElementById('coPhone').setCustomValidity('');

    // Disable button to prevent double-submit
    const btn = document.getElementById('coSubmitBtn');
    btn.disabled = true;
    btn.querySelector('span:nth-child(2)').textContent = 'Opening Payment...';

    hideModal('checkoutModal');

    const options = {
        key: CONFIG.RAZORPAY_KEY_ID,
        amount: CONFIG.AMOUNT,
        currency: CONFIG.CURRENCY,
        name: CONFIG.MERCHANT_NAME,
        description: CONFIG.DESCRIPTION,
        image: '',

        prefill: {
            name,
            email,
            contact: phone,
        },

        notes: {
            product: CONFIG.PRODUCT_NAME,
            buyer_email: email,
        },

        theme: {
            color: CONFIG.THEME_COLOR,
        },

        handler: function (response) {
            onPaymentSuccess(response, { name, email, phone });
        },

        modal: {
            ondismiss: function () {
                // Re-enable button if user closes Razorpay
                btn.disabled = false;
                btn.querySelector('span:nth-child(2)').textContent = 'Pay ₹299 Securely';
                console.log('Payment window closed by user');
            }
        }
    };

    try {
        const rzp = new Razorpay(options);
        rzp.on('payment.failed', function (response) {
            btn.disabled = false;
            btn.querySelector('span:nth-child(2)').textContent = 'Pay ₹299 Securely';
            onPaymentFailed(response);
        });
        rzp.open();
    } catch (err) {
        btn.disabled = false;
        btn.querySelector('span:nth-child(2)').textContent = 'Pay ₹299 Securely';
        alert('Could not open payment gateway. Please refresh and try again.\n\nError: ' + err.message);
        console.error('Razorpay error:', err);
    }
}


/* ─── Payment Success ─── */
function onPaymentSuccess(response, buyer) {
    showModal('processingModal');

    // Store access token in localStorage
    const accessData = {
        paymentId: response.razorpay_payment_id,
        orderId: response.razorpay_order_id || 'N/A',
        signature: response.razorpay_signature || 'N/A',
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        purchasedAt: new Date().toISOString(),
        product: CONFIG.PRODUCT_NAME,
    };

    localStorage.setItem('fmb_access', JSON.stringify(accessData));

    // Simulate brief verification delay
    setTimeout(() => {
        hideModal('processingModal');

        // Show payment details in success modal
        const details = document.getElementById('paymentDetails');
        if (details) {
            details.innerHTML = `
                <p>✅ <strong>Payment ID:</strong> ${response.razorpay_payment_id}</p>
                <p>👤 <strong>Name:</strong> ${buyer.name}</p>
                <p>📧 <strong>Email:</strong> ${buyer.email}</p>
                <p>💰 <strong>Amount:</strong> ₹${CONFIG.AMOUNT / 100}</p>
                <p>📅 <strong>Date:</strong> ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
            `;
        }

        showModal('successModal');
    }, 1500);
}

/* ─── Payment Failed ─── */
function onPaymentFailed(response) {
    hideModal('processingModal');
    const code = response.error?.code || 'UNKNOWN';
    const desc = response.error?.description || 'Payment could not be processed.';
    alert(`Payment Failed\n\nError: ${desc}\nCode: ${code}\n\nPlease try again or use a different payment method.`);
}

/* ─── Access Course after payment ─── */
function accessCourse() {
    hideModal('successModal');
    window.location.href = 'course.html';
}

/* ─── Check if user already purchased ─── */
function checkExistingAccess() {
    const access = localStorage.getItem('fmb_access');
    if (access) {
        try {
            const data = JSON.parse(access);
            // Show a returning user banner
            const banner = document.createElement('div');
            banner.style.cssText = `
                position:fixed;bottom:1.5rem;left:50%;transform:translateX(-50%);
                background:rgba(26,31,46,0.98);border:1px solid rgba(212,168,67,0.3);
                border-radius:50px;padding:0.75rem 1.75rem;
                display:flex;align-items:center;gap:0.75rem;
                font-size:0.85rem;color:#f1f5f9;z-index:9000;
                box-shadow:0 8px 32px rgba(0,0,0,0.5);
                font-family:'Inter',sans-serif;
            `;
            banner.innerHTML = `
                <span>✅</span>
                <span>Welcome back, <strong style="color:#d4a843">${data.buyerName}</strong>! You have lifetime access.</span>
                <button onclick="window.location.href='course.html'" style="
                    background:linear-gradient(135deg,#d4a843,#f0d78c);
                    color:#0a0e17;border:none;padding:0.4rem 1.1rem;
                    border-radius:20px;font-weight:700;font-size:0.8rem;
                    cursor:pointer;font-family:'Inter',sans-serif;white-space:nowrap;
                ">Open Course →</button>
            `;
            document.body.appendChild(banner);
        } catch(e) {
            localStorage.removeItem('fmb_access');
        }
    }
}

/* ─── Modal helpers ─── */
function showModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('active');
}

function hideModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('active');
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
    }
});

// Make functions globally accessible
window.initiatePayment = initiatePayment;
window.submitCheckoutForm = submitCheckoutForm;
window.scrollToPricing = scrollToPricing;
window.toggleFaq = toggleFaq;
window.accessCourse = accessCourse;

