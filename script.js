/* ══════════════════════════════════════════════════════
   FOREX MASTERY BLUEPRINT — Interactive Script
   ══════════════════════════════════════════════════════ */

/* ── Access Guard (runs immediately, before DOM ready) ── */
(function() {
    const SALES_PAGE = 'index.html';

    function redirectToSales(reason) {
        console.warn('Access denied:', reason);
        // Clear invalid data
        localStorage.removeItem('fmb_access');
        localStorage.removeItem('fmb_fp');
        window.location.replace(SALES_PAGE);
    }

    // Generate a simple device fingerprint based on browser properties
    function getFingerprint() {
        const raw = [
            navigator.userAgent,
            navigator.language,
            screen.width + 'x' + screen.height,
            screen.colorDepth,
            Intl.DateTimeFormat().resolvedOptions().timeZone,
        ].join('|');
        // Simple hash
        let h = 0;
        for (let i = 0; i < raw.length; i++) {
            h = (Math.imul(31, h) + raw.charCodeAt(i)) | 0;
        }
        return Math.abs(h).toString(16);
    }

    try {
        const raw = localStorage.getItem('fmb_access');
        if (!raw) return redirectToSales('No access token');

        const data = JSON.parse(raw);

        // 1. Must have a real Razorpay payment ID (starts with "pay_")
        if (!data.paymentId || !data.paymentId.startsWith('pay_')) {
            return redirectToSales('Invalid payment ID');
        }

        // 2. Must have a purchase timestamp
        if (!data.purchasedAt) {
            return redirectToSales('Missing purchase timestamp');
        }

        // 3. Device fingerprint check (anti-sharing)
        const fp = getFingerprint();
        const storedFp = localStorage.getItem('fmb_fp');
        if (!storedFp) {
            // First visit on this device — save fingerprint
            localStorage.setItem('fmb_fp', fp);
        } else if (storedFp !== fp) {
            // Fingerprint mismatch — possible token sharing, but allow
            // (browsers update; don't hard-block, just log)
            console.warn('FMB: Device fingerprint changed');
        }

        // 4. All checks passed — mark session as valid
        sessionStorage.setItem('fmb_session', '1');

    } catch (e) {
        redirectToSales('Corrupt access data');
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    initLoadingScreen();
    initNavigation();
    initTabs();
    initScrollAnimations();
    initCoverParticles();
    initCounterAnimation();
    initMistakeTags();
    initRangeInputs();
    initBackToTop();
    initProgressTracker();
});

/* ── Loading Screen ── */
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
    }, 1800);
}

/* ── Navigation ── */
function initNavigation() {
    const sidebar = document.getElementById('sidebar');
    const menuBtn = document.getElementById('menuBtn');
    const sidebarClose = document.getElementById('sidebarClose');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.page');

    // Mobile menu toggle
    menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    sidebarClose.addEventListener('click', () => {
        sidebar.classList.remove('open');
    });

    // Click outside to close
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && 
            !sidebar.contains(e.target) && 
            !menuBtn.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });

    // Nav item clicks
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = item.getAttribute('href').substring(1);
            const target = document.getElementById(targetId);
            
            if (target) {
                const offset = window.innerWidth <= 1024 ? 70 : 0;
                window.scrollTo({
                    top: target.offsetTop - offset,
                    behavior: 'smooth'
                });
            }

            // Close mobile sidebar
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('open');
            }
        });
    });

    // Active state on scroll
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('data-section') === id) {
                        item.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

/* ── Tabs ── */
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabGroup = btn.closest('.card-body');
            const tabId = btn.getAttribute('data-tab');

            // Remove active from all tabs in group
            tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            tabGroup.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            // Activate clicked tab
            btn.classList.add('active');
            const content = document.getElementById(`tab-${tabId}`);
            if (content) content.classList.add('active');
        });
    });
}

/* ── Scroll Animations ── */
function initScrollAnimations() {
    const animateElements = document.querySelectorAll('.animate-in');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px 0px -80px 0px',
        threshold: 0.1
    });

    animateElements.forEach(el => observer.observe(el));
}

/* ── Cover Particles ── */
function initCoverParticles() {
    const container = document.getElementById('coverParticles');
    if (!container) return;

    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${50 + Math.random() * 50}%`;
        particle.style.setProperty('--duration', `${3 + Math.random() * 5}s`);
        particle.style.setProperty('--delay', `${Math.random() * 5}s`);
        particle.style.width = `${2 + Math.random() * 4}px`;
        particle.style.height = particle.style.width;
        container.appendChild(particle);
    }
}

/* ── Counter Animation ── */
function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 40;
    const duration = 1500;
    const stepTime = duration / 40;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current);
        if (target > 10) {
            element.textContent = Math.floor(current) + '+';
        }
    }, stepTime);
}

/* ── Position Size Calculator ── */
function calculatePosition() {
    const account = parseFloat(document.getElementById('calcAccount').value) || 0;
    const riskPct = parseFloat(document.getElementById('calcRisk').value) || 0;
    const sl = parseFloat(document.getElementById('calcSL').value) || 1;
    const pipVal = parseFloat(document.getElementById('calcPipVal').value) || 10;

    const riskAmount = account * (riskPct / 100);
    const posSize = riskAmount / (sl * pipVal);
    const pipValAtSize = posSize * pipVal;

    document.getElementById('riskAmount').textContent = `$${riskAmount.toFixed(2)}`;
    document.getElementById('posSize').textContent = `${posSize.toFixed(2)} lots`;
    document.getElementById('pipValSize').textContent = `$${pipValAtSize.toFixed(2)}/pip`;

    // Animate result
    const result = document.getElementById('calcResult');
    result.style.animation = 'none';
    result.offsetHeight; // trigger reflow
    result.style.animation = 'fadeInUp 0.4s ease';
}

// Auto-calculate on input change
document.querySelectorAll('.calc-input').forEach(input => {
    input.addEventListener('input', calculatePosition);
});

/* ── Add Trade Row ── */
function addTradeRow() {
    const tbody = document.querySelector('#tradeLog tbody');
    const rowCount = tbody.querySelectorAll('tr').length + 1;
    
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${rowCount}</td>
        <td><input type="date" class="journal-input"></td>
        <td><input type="text" class="journal-input"></td>
        <td><select class="journal-input"><option>Buy</option><option>Sell</option></select></td>
        <td><input type="text" class="journal-input sm"></td>
        <td><input type="text" class="journal-input sm"></td>
        <td><input type="text" class="journal-input sm"></td>
        <td><input type="text" class="journal-input sm"></td>
        <td><input type="text" class="journal-input sm"></td>
        <td><select class="journal-input"><option>Win</option><option>Loss</option><option>BE</option></select></td>
        <td><input type="text" class="journal-input sm"></td>
    `;
    
    // Animate
    row.style.animation = 'fadeInUp 0.3s ease';
    tbody.appendChild(row);
}

/* ── Mistake Tags ── */
function initMistakeTags() {
    const tags = document.querySelectorAll('.mistake-tag');
    
    tags.forEach(tag => {
        tag.addEventListener('click', () => {
            let count = parseInt(tag.getAttribute('data-count')) || 0;
            count++;
            tag.setAttribute('data-count', count);
            
            const countEl = tag.querySelector('.tag-count');
            countEl.textContent = count;
            
            // Visual feedback
            tag.style.transform = 'scale(1.05)';
            tag.style.borderColor = 'var(--red)';
            tag.style.background = 'var(--red-bg)';
            
            setTimeout(() => {
                tag.style.transform = '';
            }, 200);
        });
    });
}

/* ── Range Inputs ── */
function initRangeInputs() {
    document.querySelectorAll('.range-input').forEach(input => {
        const val = input.nextElementSibling;
        input.addEventListener('input', () => {
            if (val) val.textContent = input.value;
        });
    });
}

/* ── Back to Top ── */
function initBackToTop() {
    const btn = document.getElementById('backToTop');
    const mainContent = document.getElementById('mainContent');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ── Progress Tracker ── */
function initProgressTracker() {
    const sections = document.querySelectorAll('.section-page');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const mobileProgress = document.getElementById('mobileProgress');
    const visitedSections = new Set();

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                visitedSections.add(entry.target.id);
                const progress = Math.round((visitedSections.size / sections.length) * 100);
                
                if (progressFill) progressFill.style.width = `${progress}%`;
                if (progressText) progressText.textContent = `${progress}% Complete`;
                if (mobileProgress) mobileProgress.textContent = `${progress}%`;
            }
        });
    }, {
        root: null,
        rootMargin: '-30% 0px -30% 0px',
        threshold: 0
    });

    sections.forEach(section => observer.observe(section));
}

// Make calculatePosition and addTradeRow globally accessible
window.calculatePosition = calculatePosition;
window.addTradeRow = addTradeRow;
