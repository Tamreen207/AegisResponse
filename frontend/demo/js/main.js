/* ============================================
   AegisResponse - Main JavaScript
   National Hackathon 2025
   ============================================ */

// ============================================
// Configuration & State
// ============================================

const APP_STATE = {
  currentSection: 'home',
  sidebarActive: 'overview',
  mapPoints: [],
  incidentData: [],
  resources: [],
  volunteers: [],
  alerts: [],
  chartWidth: 0
};

// ============================================
// Mock Data
// ============================================

const INCIDENT_TYPES = ['Flood', 'Fire', 'Earthquake', 'Cyclone', 'Landslide', 'Chemical Spill', 'Building Collapse', 'Tsunami'];
const CITIES = [
  { city: 'Mumbai', state: 'Maharashtra' },
  { city: 'Delhi', state: 'Delhi' },
  { city: 'Kolkata', state: 'West Bengal' },
  { city: 'Chennai', state: 'Tamil Nadu' },
  { city: 'Bengaluru', state: 'Karnataka' },
  { city: 'Hyderabad', state: 'Telangana' },
  { city: 'Pune', state: 'Maharashtra' },
  { city: 'Ahmedabad', state: 'Gujarat' },
  { city: 'Jaipur', state: 'Rajasthan' },
  { city: 'Lucknow', state: 'Uttar Pradesh' },
  { city: 'Guwahati', state: 'Assam' },
  { city: 'Dehradun', state: 'Uttarakhand' }
];

const SEVERITY_LEVELS = ['critical', 'high', 'medium', 'low'];
const STATUSES = ['active', 'assigned', 'resolved', 'pending'];
const RESOURCES_LIST = [
  { name: 'Medical Kits', type: 'Medical', qty: 2450, used: 2187 },
  { name: 'Food Packages', type: 'Food', qty: 12400, used: 8900 },
  { name: 'Shelter Units', type: 'Shelter', qty: 850, used: 663 },
  { name: 'Rescue Boats', type: 'Rescue', qty: 320, used: 294 },
  { name: 'Satellite Phones', type: 'Communication', qty: 1500, used: 810 },
  { name: 'Generators', type: 'Power', qty: 780, used: 546 }
];

function generateMockIncidents(count) {
  const incidents = [];
  for (let i = 0; i < count; i++) {
    const location = CITIES[Math.floor(Math.random() * CITIES.length)];
    const severity = SEVERITY_LEVELS[Math.floor(Math.random() * SEVERITY_LEVELS.length)];
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const now = new Date();
    const timeAgo = new Date(now - Math.random() * 72 * 60 * 60 * 1000);

    incidents.push({
      id: `INC-2025-${String(i + 1001).padStart(4, '0')}`,
      type: INCIDENT_TYPES[Math.floor(Math.random() * INCIDENT_TYPES.length)],
      location: `${location.city}, ${location.state}`,
      severity,
      status,
      aiScore: severity === 'critical' ? Math.random() * 0.1 + 0.9 :
               severity === 'high' ? Math.random() * 0.2 + 0.7 :
               Math.random() * 0.3 + 0.4,
      time: formatTimeAgo(timeAgo),
      peopleAffected: Math.floor(Math.random() * 500) + 10,
      description: 'Emergency incident reported by citizens via mobile app. AI analysis in progress.'
    });
  }
  return incidents.sort((a, b) => {
    const severityWeight = { critical: 0, high: 1, medium: 2, low: 3 };
    return severityWeight[a.severity] - severityWeight[b.severity];
  });
}

function formatTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// ============================================
// Particle System
// ============================================

class ParticleSystem {
class ParticleSystem {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    if (!this.container) return;
    this.particles = [];
    this.particleCount = 50;
    this.createParticles();
  }

  createParticles() {
    for (let i = 0; i < this.particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'aegis-particle';
      const size = Math.random() * 3 + 1;
      const colorR = Math.random() > 0.5 ? '0, 212, 255' : '123, 47, 247';
      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: rgba(${colorR}, ${Math.random() * 0.6 + 0.2});
        border-radius: 50%;
        left: ${Math.random() * 100}%;
        top: ${Math.random() * 100}%;
        animation: aegisParticleFloat ${Math.random() * 15 + 10}s linear infinite;
        animation-delay: ${Math.random() * 10}s;
        pointer-events: none;
      `;
      this.container.appendChild(particle);
      this.particles.push(particle);
    }
  }
}
}

// ============================================
// Chart Drawing with Canvas
// ============================================

class SimpleChart {
  static drawLine(canvasId, data, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width || 200;
    canvas.height = rect.height || 50;

    const width = canvas.width;
    const height = canvas.height;
    const padding = 5;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');

    ctx.beginPath();
    ctx.moveTo(padding, height - padding - ((data[0] - min) / range) * (height - 2 * padding));

    for (let i = 1; i < data.length; i++) {
      const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((data[i] - min) / range) * (height - 2 * padding);
      ctx.lineTo(x, y);
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.lineTo(width - padding, height);
    ctx.lineTo(padding, height);
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  static drawIncidentChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = canvas.parentElement.clientWidth || 600;
    canvas.height = canvas.parentElement.clientHeight || 200;

    const width = canvas.width;
    const height = canvas.height;
    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const floodData = [45, 52, 38, 65, 48, 55, 72];
    const fireData = [32, 28, 45, 38, 42, 35, 28];
    const earthquakeData = [12, 8, 15, 10, 18, 14, 11];

    const maxVal = Math.max(...floodData, ...fireData, ...earthquakeData) * 1.1;

    ctx.clearRect(0, 0, width, height);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (i / 5) * chartHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      ctx.fillStyle = '#6b7280';
      ctx.font = '11px Inter';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxVal - (i / 5) * maxVal), padding.left - 10, y + 4);
    }

    // X-axis labels
    ctx.textAlign = 'center';
    days.forEach((day, i) => {
      const x = padding.left + (i / (days.length - 1)) * chartWidth;
      ctx.fillText(day, x, height - 10);
    });

    // Draw lines
    const drawLine = (data, color) => {
      ctx.beginPath();
      data.forEach((val, i) => {
        const x = padding.left + (i / (data.length - 1)) * chartWidth;
        const y = padding.top + chartHeight - (val / maxVal) * chartHeight;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Points
      data.forEach((val, i) => {
        const x = padding.left + (i / (data.length - 1)) * chartWidth;
        const y = padding.top + chartHeight - (val / maxVal) * chartHeight;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#0a0e17';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    };

    drawLine(floodData, '#00d4ff');
    drawLine(fireData, '#ff3366');
    drawLine(earthquakeData, '#ffab00');
  }
}

// ============================================
// Table Population
// ============================================

function populateIncidentsTable() {
  const tbody = document.getElementById('incidents-table-body');
  if (!tbody) return;

  const incidents = generateMockIncidents(10);

  tbody.innerHTML = incidents.map(inc => `
    <tr>
      <td><strong>${inc.id}</strong></td>
      <td>${inc.type}</td>
      <td>${inc.location}</td>
      <td><span class="severity-badge ${inc.severity}">${inc.severity}</span></td>
      <td><span class="status-badge ${inc.status}">${inc.status}</span></td>
      <td>
        <span class="ai-score ${inc.aiScore > 0.8 ? 'high' : inc.aiScore > 0.5 ? 'medium' : 'low'}">
          <i class="fas fa-${inc.aiScore > 0.8 ? 'check-circle' : inc.aiScore > 0.5 ? 'exclamation-circle' : 'times-circle'}"></i>
          ${(inc.aiScore * 100).toFixed(0)}%
        </span>
      </td>
      <td>${inc.time}</td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="viewIncident('${inc.id}')">
          <i class="fas fa-eye"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// ============================================
// Map Interactivity
// ============================================

function initMapPoints() {
  const points = document.querySelectorAll('.map-point');
  points.forEach(point => {
    point.addEventListener('click', () => {
      const severity = point.dataset.severity;
      const label = point.querySelector('.point-label')?.textContent || 'Unknown';
      alert(`Incident Details:\n\n${label}\nSeverity: ${severity.toUpperCase()}\n\nResponse team dispatched.`);
    });
  });
}

function refreshMap() {
  const points = document.querySelectorAll('.map-point');
  points.forEach((point, i) => {
    point.style.animation = 'none';
    point.offsetHeight;
    point.style.animation = `pulseRing 2s infinite ${i * 0.3}s`;
  });
}

// ============================================
// Sidebar Navigation
// ============================================

function initSidebar() {
  const items = document.querySelectorAll('.sidebar-item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

// ============================================
// Live Data Simulation
// ============================================

function updateLiveStats() {
  const criticalEl = document.getElementById('critical-count');
  const alertEl = document.getElementById('alert-count');
  const resourceEl = document.getElementById('resource-count');
  const volunteerEl = document.getElementById('volunteer-count');

  if (criticalEl) {
    const current = parseInt(criticalEl.textContent);
    criticalEl.textContent = current + Math.floor(Math.random() * 3) - 1;
  }
  if (alertEl) {
    const current = parseInt(alertEl.textContent.replace(/,/g, ''));
    alertEl.textContent = (current + Math.floor(Math.random() * 5) - 2).toLocaleString();
  }
  if (resourceEl) {
    const current = parseInt(resourceEl.textContent.replace(/,/g, ''));
    resourceEl.textContent = (current + Math.floor(Math.random() * 10) - 5).toLocaleString();
  }
  if (volunteerEl) {
    const current = parseInt(volunteerEl.textContent.replace(/,/g, ''));
    volunteerEl.textContent = (current + Math.floor(Math.random() * 8) - 4).toLocaleString();
  }
}

// ============================================
// Scroll Animations
// ============================================

function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.feature-card, .ai-card, .tech-card, .arch-box').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });
}

// ============================================
// Modal Functions
// ============================================

function showLogin() {
  document.getElementById('loginModal').classList.add('show');
}

function closeLogin() {
  document.getElementById('loginModal').classList.remove('show');
}

function showDemo() {
  document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
}

function scrollToDashboard() {
  document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
}

function viewIncident(id) {
  alert(`Viewing incident ${id}:\n\nFull details, response status, and available resources.`);
}

function startDemo() {
  document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// Navigation Active State
// ============================================

function initNavigation() {
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

// ============================================
// Initialize Application
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Initialize particles
  new ParticleSystem('particles');

  // Initialize charts
  SimpleChart.drawLine('chart-critical', [15, 18, 12, 25, 20, 23, 28, 22, 26, 23], '#ff1744');
  SimpleChart.drawLine('chart-alerts', [140, 155, 148, 160, 152, 158, 145, 156, 162, 156], '#00d4ff');
  SimpleChart.drawLine('chart-resources', [1100, 1150, 1180, 1200, 1220, 1230, 1240, 1245], '#00e676');
  SimpleChart.drawLine('chart-volunteers', [3600, 3650, 3700, 3750, 3780, 3800, 3850, 3892], '#7b2ff7');
  SimpleChart.drawIncidentChart('incidentChart');

  // Populate table
  populateIncidentsTable();

  // Initialize interactions
  initMapPoints();
  initSidebar();
  initNavigation();

  // Start live updates
  setInterval(updateLiveStats, 3000);

  // Initialize scroll animations after a small delay
  setTimeout(initScrollAnimations, 100);

  // Redraw charts on resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      SimpleChart.drawIncidentChart('incidentChart');
    }, 250);
  });

  // Close modal on outside click
  document.getElementById('loginModal').addEventListener('click', (e) => {
    if (e.target === document.getElementById('loginModal')) {
      closeLogin();
    }
  });

  console.log('%c🛡️  AegisResponse Initialized', 'color: #00d4ff; font-size: 16px; font-weight: bold;');
  console.log('%cAI-Powered Disaster Response Platform', 'color: #7b2ff7; font-size: 12px;');
  console.log('%cNational Hackathon 2025', 'color: #ff3366; font-size: 12px;');
});
