/* GroceryNow JS - Enterprise FMCG Distribution Cloud Logic */

document.addEventListener('DOMContentLoaded', () => {
  const safeCreateIcons = () => {
    try {
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    } catch (e) {
      console.warn("Lucide icons failed to load or render:", e);
    }
  };


  // --- PREMIUM TOAST NOTIFICATION SERVICE ---
  const showToast = (title, message, type = 'blue') => {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast-card';

    const icons = {
      success: 'check-circle-2',
      warning: 'alert-triangle',
      blue: 'info',
      danger: 'x-circle'
    };

    const colorClasses = {
      success: 'icon-green',
      warning: 'icon-orange',
      blue: 'icon-blue',
      danger: 'icon-orange'
    };

    const icon = icons[type] || 'info';
    const colorClass = colorClasses[type] || 'icon-blue';

    toast.innerHTML = `
      <div class="toast-icon ${colorClass}">
        <i data-lucide="${icon}" style="width: 18px; height: 18px;"></i>
      </div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
    `;

    container.appendChild(toast);
    
    // safe wrapper check
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // Trigger frame repaint and apply entry class
    setTimeout(() => {
      toast.classList.add('show');
    }, 50);

    // Dismiss trigger after 4s
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        toast.remove();
      }, 500);
    }, 4000);
  };

  // --- MOCK DATABASE STORES ---
  let inventoryData = [
    { id: 1, name: "Fresh Organic Bananas", sku: "SKU-ORG-BAN", category: "Produce", warehouse: "US-East Hub", stock: 420, price: 1.89, status: "Low Stock" },
    { id: 2, name: "Greek Yogurt Strawberry 6pk", sku: "SKU-DAI-YOG", category: "Dairy", warehouse: "US-East Hub", stock: 1200, price: 5.49, status: "In Stock" },
    { id: 3, name: "Artisanal Sourdough Loaf", sku: "SKU-BAK-SOU", category: "Packaged", warehouse: "US-West Hub", stock: 850, price: 4.25, status: "In Stock" },
    { id: 4, name: "Organic Unsweetened Almond Milk", sku: "SKU-DAI-ALM", category: "Dairy", warehouse: "US-West Hub", stock: 320, price: 3.99, status: "Low Stock" },
    { id: 5, name: "Premium Frozen Thin Crust Pizza", sku: "SKU-FRO-PIZ", category: "Frozen", warehouse: "US-Central Hub", stock: 2400, price: 8.99, status: "In Stock" },
    { id: 6, name: "Extra Virgin Olive Oil 1L", sku: "SKU-PAN-OIL", category: "Packaged", warehouse: "US-Central Hub", stock: 110, price: 14.50, status: "Low Stock" },
    { id: 7, name: "Honey Oat Crunchy Cereal", sku: "SKU-PAN-CER", category: "Packaged", warehouse: "US-South Hub", stock: 3100, price: 4.79, status: "In Stock" },
    { id: 8, name: "100% Pulp Free Orange Juice", sku: "SKU-BEV-ORJ", category: "Produce", warehouse: "US-South Hub", stock: 0, price: 4.99, status: "Out of Stock" }
  ];

  let ordersData = [
    { 
      id: "G-8812", 
      customer: "Whole Foods Market NY", 
      date: "2026-06-16", 
      status: "Pending", 
      destination: "72 Logistics Ave, Secaucus, NJ",
      warehouse: "US-East Hub",
      items: [
        { name: "Fresh Organic Bananas", qty: 250, price: 1.89 },
        { name: "Greek Yogurt Strawberry 6pk", qty: 120, price: 5.49 }
      ],
      timeline: [
        { title: "Order Confirmed", time: "June 16, 2026 14:32", completed: true },
        { title: "Inventory Locked", time: "June 16, 2026 14:35", completed: true },
        { title: "Packing Manifest Generated", time: "", completed: false },
        { title: "Dispatched from Gate", time: "", completed: false },
        { title: "Delivered to Dock", time: "", completed: false }
      ]
    },
    { 
      id: "G-8813", 
      customer: "Kroger Supply Center", 
      date: "2026-06-16", 
      status: "Packing", 
      destination: "105 Industrial Pkwy, Cleveland, OH",
      warehouse: "US-Central Hub",
      items: [
        { name: "Premium Frozen Thin Crust Pizza", qty: 400, price: 8.99 },
        { name: "Extra Virgin Olive Oil 1L", qty: 50, price: 14.50 }
      ],
      timeline: [
        { title: "Order Confirmed", time: "June 16, 2026 11:20", completed: true },
        { title: "Inventory Locked", time: "June 16, 2026 11:25", completed: true },
        { title: "Packing Manifest Generated", time: "June 16, 2026 16:10", completed: true },
        { title: "Dispatched from Gate", time: "", completed: false },
        { title: "Delivered to Dock", time: "", completed: false }
      ]
    },
    { 
      id: "G-8814", 
      customer: "Trader Joe's CA", 
      date: "2026-06-15", 
      status: "Shipped", 
      destination: "500 Foothill Blvd, Pasadena, CA",
      warehouse: "US-West Hub",
      items: [
        { name: "Artisanal Sourdough Loaf", qty: 300, price: 4.25 },
        { name: "Organic Unsweetened Almond Milk", qty: 150, price: 3.99 }
      ],
      timeline: [
        { title: "Order Confirmed", time: "June 15, 2026 09:12", completed: true },
        { title: "Inventory Locked", time: "June 15, 2026 09:15", completed: true },
        { title: "Packing Manifest Generated", time: "June 15, 2026 13:40", completed: true },
        { title: "Dispatched from Gate", time: "June 15, 2026 18:00", completed: true },
        { title: "Delivered to Dock", time: "", completed: false }
      ]
    },
    { 
      id: "G-8815", 
      customer: "Target Logistics South", 
      date: "2026-06-14", 
      status: "Delivered", 
      destination: "800 Peachtree St, Atlanta, GA",
      warehouse: "US-South Hub",
      items: [
        { name: "Honey Oat Crunchy Cereal", qty: 800, price: 4.79 }
      ],
      timeline: [
        { title: "Order Confirmed", time: "June 14, 2026 08:00", completed: true },
        { title: "Inventory Locked", time: "June 14, 2026 08:05", completed: true },
        { title: "Packing Manifest Generated", time: "June 14, 2026 10:30", completed: true },
        { title: "Dispatched from Gate", time: "June 14, 2026 14:20", completed: true },
        { title: "Delivered to Dock", time: "June 15, 2026 10:45", completed: true }
      ]
    }
  ];

  let warehouseData = [
    { id: "east", name: "US-East Logistics Hub", location: "New Jersey, NJ", capacity: 82, temp: 4, humidity: 62, activeTrucks: 5 },
    { id: "west", name: "US-West Logistics Hub", location: "Oakland, CA", capacity: 48, temp: 5, humidity: 58, activeTrucks: 3 },
    { id: "central", name: "US-Central Depot", location: "Chicago, IL", capacity: 94, temp: 2, humidity: 65, activeTrucks: 8 },
    { id: "south", name: "US-South Hub", location: "Dallas, TX", capacity: 61, temp: 6, humidity: 55, activeTrucks: 4 }
  ];

  // --- STATE VARIABLES ---
  let currentTheme = 'dark';
  let activePage = 'dashboard';
  let selectedOrder = null;
  let chartsStore = {};

  // Color tokens mapped for ChartJS grids/labels
  const chartThemeColors = {
    dark: {
      text: '#94a3b8',
      grid: 'rgba(255, 255, 255, 0.05)',
      cardBg: 'rgba(15, 23, 42, 0.45)'
    },
    light: {
      text: '#475569',
      grid: 'rgba(15, 23, 42, 0.05)',
      cardBg: 'rgba(255, 255, 255, 0.55)'
    }
  };

  // Initialize Lucide Icons
  safeCreateIcons();

  // Helper: update chart settings dynamically on theme switch
  const updateChartColors = () => {
    const configTheme = chartThemeColors[currentTheme];
    Object.keys(chartsStore).forEach(key => {
      const chart = chartsStore[key];
      if (chart) {
        // Update grid ticks & fonts
        if (chart.options.scales) {
          if (chart.options.scales.x) {
            chart.options.scales.x.grid.color = configTheme.grid;
            chart.options.scales.x.ticks.color = configTheme.text;
          }
          if (chart.options.scales.y) {
            chart.options.scales.y.grid.color = configTheme.grid;
            chart.options.scales.y.ticks.color = configTheme.text;
          }
        }
        if (chart.options.plugins && chart.options.plugins.legend) {
          chart.options.plugins.legend.labels.color = configTheme.text;
        }
        chart.update();
      }
    });
  };

  // --- TRANSITION THEME (DARK / LIGHT) ---
  const applyTheme = (theme) => {
    currentTheme = theme;
    const root = document.documentElement;
    const moonIcon = document.getElementById('theme-icon-moon');
    const sunIcon = document.getElementById('theme-icon-sun');
    const loginMoonIcon = document.getElementById('login-theme-icon-moon');
    const loginSunIcon = document.getElementById('login-theme-icon-sun');
    
    if (theme === 'light') {
      root.classList.add('light');
      if (moonIcon) moonIcon.classList.add('hidden');
      if (sunIcon) sunIcon.classList.remove('hidden');
      if (loginMoonIcon) loginMoonIcon.classList.add('hidden');
      if (loginSunIcon) loginSunIcon.classList.remove('hidden');
    } else {
      root.classList.remove('light');
      if (moonIcon) moonIcon.classList.remove('hidden');
      if (sunIcon) sunIcon.classList.add('hidden');
      if (loginMoonIcon) loginMoonIcon.classList.remove('hidden');
      if (loginSunIcon) loginSunIcon.classList.add('hidden');
    }
    
    localStorage.setItem('grocerynow-theme', theme);
    
    // Dynamically redraw active charts to adjust grid lines and texts
    updateChartColors();
  };

  // Toggle Theme Listeners
  const onThemeToggle = () => {
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  };

  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', onThemeToggle);
  }

  const loginThemeToggleBtn = document.getElementById('login-theme-toggle-btn');
  if (loginThemeToggleBtn) {
    loginThemeToggleBtn.addEventListener('click', onThemeToggle);
  }

  // Load Theme Preference
  const savedTheme = localStorage.getItem('grocerynow-theme') || 'dark';
  applyTheme(savedTheme);

  // --- LOGIN ROUTING SYSTEM ---
  const loginForm = document.getElementById('login-form');
  const loginView = document.getElementById('login-view');
  const appShell = document.getElementById('app-shell');
  const loginError = document.getElementById('login-error');

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();

    if ((user === 'admin' || user === 'admin@grocerynow.com') && pass === 'admin123') {
      loginError.classList.add('hidden');
      loginView.classList.add('hidden');
      appShell.classList.remove('hidden');
      
      // Load first page elements
      renderDashboardMetrics();
      initializeDashboardCharts();
      safeCreateIcons();
      showToast('Welcome back, Admin', 'GroceryNow cloud analytics and logs synchronized successfully.', 'success');
    } else {
      loginError.classList.remove('hidden');
    }
  });

  // Logout Trigger
  document.getElementById('logout-trigger').addEventListener('click', () => {
    appShell.classList.add('hidden');
    loginView.classList.remove('hidden');
    document.getElementById('password').value = '';
    destroyAllCharts();
  });

  // --- SIDEBAR NAVIGATION CONTROL ---
  const menuLinks = document.querySelectorAll('.sidebar-item-link');
  const pageViews = document.querySelectorAll('.page-view');
  const currentPageHeader = document.getElementById('current-page-header');

  const switchPage = (targetPage) => {
    activePage = targetPage;
    
    // Update active sidebar item
    menuLinks.forEach(link => {
      if (link.getAttribute('data-page') === targetPage) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Toggle pages
    pageViews.forEach(view => {
      if (view.id === `view-${targetPage}`) {
        view.classList.remove('hidden');
      } else {
        view.classList.add('hidden');
      }
    });

    // Update Header Text
    const titles = {
      'dashboard': 'Enterprise Logistics Dashboard',
      'inventory': 'FMCG Inventory Directory',
      'warehouse': 'Warehouse Telemetry Portal',
      'orders': 'Fulfillment & Dispatches',
      'reporting': 'Reporting & Audits',
      'executive': 'Executive Boardroom Insights',
      'aws-calculator': 'AWS Cloud Cost Calculator'
    };
    currentPageHeader.textContent = titles[targetPage] || 'Dashboard';

    // Route-specific load hooks
    if (targetPage === 'dashboard') {
      renderDashboardMetrics();
      initializeDashboardCharts();
    } else if (targetPage === 'inventory') {
      renderInventoryTable();
    } else if (targetPage === 'warehouse') {
      renderWarehouseDashboard();
    } else if (targetPage === 'orders') {
      renderOrdersTable();
    } else if (targetPage === 'reporting') {
      // Keep state or reset
    } else if (targetPage === 'executive') {
      initializeExecutiveCharts();
    } else if (targetPage === 'aws-calculator') {
      initializeAwsCalculator();
    }

    // Close mobile drawer on routing
    document.getElementById('sidebar').classList.remove('open');
    safeCreateIcons();
  };

  menuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const page = link.getAttribute('data-page');
      switchPage(page);
    });
  });

  // Collapse Sidebar Desktop
  const sidebar = document.getElementById('sidebar');
  const collapseToggle = document.getElementById('sidebar-collapse-toggle');
  const collapseIcon = document.getElementById('collapse-icon');

  collapseToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    if (sidebar.classList.contains('collapsed')) {
      collapseIcon.setAttribute('data-lucide', 'chevron-right');
    } else {
      collapseIcon.setAttribute('data-lucide', 'chevron-left');
    }
    safeCreateIcons();
    
    // Small timeout to allow transition to finish, then resize charts to fit new container widths
    setTimeout(() => {
      Object.values(chartsStore).forEach(chart => {
        if (chart) chart.resize();
      });
    }, 310);
  });

  // Mobile Hamburger Toggle
  const mobileToggle = document.getElementById('mobile-sidebar-toggle');
  mobileToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  // Notification click toggle drawer
  const notificationBell = document.getElementById('notification-bell-btn');
  const notificationDropdown = document.getElementById('notification-dropdown');
  const badgeCount = document.getElementById('notif-badge-count');

  notificationBell.addEventListener('click', (e) => {
    e.stopPropagation();
    notificationDropdown.classList.toggle('open');
  });

  document.addEventListener('click', () => {
    notificationDropdown.classList.remove('open');
  });

  document.getElementById('clear-notifications').addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const items = notificationDropdown.querySelectorAll('.notification-item');
    items.forEach(el => el.remove());
    badgeCount.textContent = '0';
    badgeCount.classList.add('hidden');
  });

  // Helper: destroy active charts
  const destroyAllCharts = () => {
    Object.keys(chartsStore).forEach(key => {
      if (chartsStore[key]) {
        chartsStore[key].destroy();
        chartsStore[key] = null;
      }
    });
  };




  // --- VIEW: DASHBOARD OVERVIEW ---
  const renderDashboardMetrics = () => {
    // Total Revenue from Shipped & Delivered orders
    let totalRev = ordersData
      .filter(o => o.status === 'Shipped' || o.status === 'Delivered')
      .reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + (item.qty * item.price), 0), 0);
    
    // Offset baseline mock revenue
    totalRev += 1238500; 

    // Formatting
    document.getElementById('kpi-revenue').textContent = '₹' + totalRev.toLocaleString('en-US', { maximumFractionDigits: 0 });

    // Active Shipments (Pending, Packing, Shipped)
    const activeShip = ordersData.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
    document.getElementById('kpi-shipments').textContent = activeShip + 150; // Dynamic component plus mockup base

    // Critical Alerts: count inventory with "Low Stock" or "Out of Stock"
    const lowStockCount = inventoryData.filter(item => item.stock < 500).length;
    const alertKpi = document.getElementById('kpi-alerts');
    alertKpi.textContent = lowStockCount;
    if (lowStockCount > 3) {
      alertKpi.style.color = 'var(--color-danger)';
    } else {
      alertKpi.style.color = 'var(--color-warning)';
    }
  };

  const initializeDashboardCharts = () => {
    if (typeof Chart === 'undefined') { console.warn('Chart.js not loaded.'); return; }
    const themeConf = chartThemeColors[currentTheme];

    // Chart 1: Sales Trends (Line)
    const salesCtx = document.getElementById('salesTrendsChart').getContext('2d');
    if (chartsStore['sales']) chartsStore['sales'].destroy();

    const blueGrad = salesCtx.createLinearGradient(0, 0, 0, 300);
    blueGrad.addColorStop(0, 'rgba(37, 99, 235, 0.4)');
    blueGrad.addColorStop(1, 'rgba(37, 99, 235, 0.0)');

    const greenGrad = salesCtx.createLinearGradient(0, 0, 0, 300);
    greenGrad.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
    greenGrad.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

    chartsStore['sales'] = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
          {
            label: 'E-Commerce Retail API',
            data: [18000, 24000, 29000, 22000, 38000, 48000],
            borderColor: '#2563eb',
            backgroundColor: blueGrad,
            fill: true,
            tension: 0.35,
            borderWidth: 3
          },
          {
            label: 'B2B Distribution Hubs',
            data: [28000, 32000, 25000, 35000, 42000, 52000],
            borderColor: '#10b981',
            backgroundColor: greenGrad,
            fill: true,
            tension: 0.35,
            borderWidth: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: themeConf.text, font: { family: 'Plus Jakarta Sans' } } }
        },
        scales: {
          x: { grid: { color: themeConf.grid }, ticks: { color: themeConf.text } },
          y: { grid: { color: themeConf.grid }, ticks: { color: themeConf.text } }
        }
      }
    });

    // Chart 2: Inventory Category Mix (Doughnut)
    const mixCtx = document.getElementById('categoryMixChart').getContext('2d');
    if (chartsStore['mix']) chartsStore['mix'].destroy();

    // Group current inventory categories count
    let sums = { Produce: 0, Dairy: 0, Packaged: 0, Frozen: 0 };
    inventoryData.forEach(item => {
      if (sums[item.category] !== undefined) {
        sums[item.category] += item.stock;
      }
    });

    chartsStore['mix'] = new Chart(mixCtx, {
      type: 'doughnut',
      data: {
        labels: ['Produce / Fresh', 'Dairy & Eggs', 'Packaged Goods', 'Frozen Foods'],
        datasets: [{
          data: [sums.Produce, sums.Dairy, sums.Packaged, sums.Frozen],
          backgroundColor: ['#10b981', '#06b6d4', '#2563eb', '#f59e0b'],
          borderColor: 'transparent',
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: themeConf.text, font: { family: 'Plus Jakarta Sans' } }
          }
        },
        cutout: '68%'
      }
    });
  };


  // --- VIEW: INVENTORY TABLE MANAGEMENT ---
  const inventoryTbody = document.getElementById('inventory-table-body');
  const searchInput = document.getElementById('inventory-search');
  const categoryFilter = document.getElementById('inventory-category-filter');
  const stockFilter = document.getElementById('inventory-stock-filter');

  const renderInventoryTable = () => {
    inventoryTbody.innerHTML = '';
    const q = searchInput.value.toLowerCase().trim();
    const cat = categoryFilter.value;
    const stockLvl = stockFilter.value;

    const filtered = inventoryData.filter(item => {
      const matchSearch = item.name.toLowerCase().includes(q) || item.sku.toLowerCase().includes(q);
      const matchCategory = cat === 'ALL' || item.category === cat;
      
      let matchStock = true;
      if (stockLvl === 'LOW') matchStock = item.stock > 0 && item.stock < 500;
      else if (stockLvl === 'OUT') matchStock = item.stock === 0;
      else if (stockLvl === 'GOOD') matchStock = item.stock >= 500;

      return matchSearch && matchCategory && matchStock;
    });

    if (filtered.length === 0) {
      inventoryTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 2rem;">No matching FMCG products found in system registry.</td></tr>`;
      return;
    }

    filtered.forEach(item => {
      let statusBadgeClass = 'badge-success';
      if (item.stock === 0) statusBadgeClass = 'badge-danger';
      else if (item.stock < 500) statusBadgeClass = 'badge-warning';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div style="font-weight: 700; color: var(--text-primary);">${item.name}</div>
        </td>
        <td><code>${item.sku}</code></td>
        <td>${item.category}</td>
        <td>${item.warehouse}</td>
        <td>
          <div style="display:flex; align-items:center; gap: 0.5rem;">
            <span style="font-weight: 600;">${item.stock.toLocaleString()}</span>
            <div style="display: flex; flex-direction:column; gap:2px;">
              <button class="adjust-stock-btn btn-action-mini" data-id="${item.id}" data-action="add" style="padding:0; border:none; background:transparent; color: var(--primary-green); cursor:pointer;" title="Add 100 Units"><i data-lucide="plus-circle" style="width:14px; height:14px;"></i></button>
              <button class="adjust-stock-btn btn-action-mini" data-id="${item.id}" data-action="sub" style="padding:0; border:none; background:transparent; color: var(--color-danger); cursor:pointer;" title="Deduct 100 Units"><i data-lucide="minus-circle" style="width:14px; height:14px;"></i></button>
            </div>
          </div>
        </td>
        <td>₹${item.price.toFixed(2)}</td>
        <td><span class="badge ${statusBadgeClass}">${item.status}</span></td>
        <td>
          <button class="btn-secondary delete-prod-btn" data-id="${item.id}" style="padding: 0.3rem 0.5rem; color: var(--color-danger); border-color: rgba(239,68,68,0.15);"><i data-lucide="trash-2" style="width:14px; height:14px;"></i></button>
        </td>
      `;
      inventoryTbody.appendChild(tr);
    });

    // Wire action buttons
    document.querySelectorAll('.adjust-stock-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = parseInt(btn.getAttribute('data-id'));
        const act = btn.getAttribute('data-action');
        adjustStock(pid, act);
      });
    });

    document.querySelectorAll('.delete-prod-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = parseInt(btn.getAttribute('data-id'));
        deleteProduct(pid);
      });
    });

    safeCreateIcons();
  };

  const adjustStock = (id, action) => {
    const item = inventoryData.find(i => i.id === id);
    if (!item) return;

    if (action === 'add') {
      item.stock += 100;
    } else {
      item.stock = Math.max(0, item.stock - 100);
    }

    // Recalculate status
    if (item.stock === 0) item.status = 'Out of Stock';
    else if (item.stock < 500) item.status = 'Low Stock';
    else item.status = 'In Stock';

    renderInventoryTable();
    renderDashboardMetrics();
  };

  const deleteProduct = (id) => {
    if (confirm("Are you sure you want to retire this product from register?")) {
      inventoryData = inventoryData.filter(i => i.id !== id);
      renderInventoryTable();
      renderDashboardMetrics();
    }
  };

  // Bind filter triggers
  searchInput.addEventListener('input', renderInventoryTable);
  categoryFilter.addEventListener('change', renderInventoryTable);
  stockFilter.addEventListener('change', renderInventoryTable);

  // Modal Dialog Actions for Registration
  const addModal = document.getElementById('add-product-modal');
  const openModalBtn = document.getElementById('add-inventory-item-btn');
  const closeModalTrigger = document.getElementById('modal-close-trigger');
  const cancelModalTrigger = document.getElementById('modal-cancel-trigger');
  const addProductForm = document.getElementById('add-product-form');

  const toggleModal = (show) => {
    if (show) addModal.classList.add('open');
    else {
      addModal.classList.remove('open');
      addProductForm.reset();
    }
  };

  openModalBtn.addEventListener('click', () => toggleModal(true));
  closeModalTrigger.addEventListener('click', () => toggleModal(false));
  cancelModalTrigger.addEventListener('click', () => toggleModal(false));

  addProductForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('prod-name').value.trim();
    const sku = document.getElementById('prod-sku').value.trim().toUpperCase();
    const category = document.getElementById('prod-category').value;
    const warehouse = document.getElementById('prod-warehouse').value;
    const stock = parseInt(document.getElementById('prod-stock').value);
    const price = parseFloat(document.getElementById('prod-price').value);

    let status = 'In Stock';
    if (stock === 0) status = 'Out of Stock';
    else if (stock < 500) status = 'Low Stock';

    const newId = inventoryData.length ? Math.max(...inventoryData.map(i => i.id)) + 1 : 1;
    inventoryData.push({ id: newId, name, sku, category, warehouse, stock, price, status });

    toggleModal(false);
    renderInventoryTable();
    renderDashboardMetrics();
    
    // Add success system notification
    showToast('Product Registered', `${name} successfully added to central registries.`, 'success');
  });

  // Helper helper to append user-triggered notifications
  const addSystemNotification = (msg, type = 'blue') => {
    const parent = document.getElementById('notification-dropdown');
    const badge = document.getElementById('notif-badge-count');
    
    const colors = {
      success: 'var(--primary-green)',
      warning: 'var(--color-warning)',
      blue: 'var(--primary-blue)',
      danger: 'var(--color-danger)'
    };

    const newNotif = document.createElement('div');
    newNotif.className = 'notification-item';
    newNotif.innerHTML = `
      <div style="font-weight: 600; color: ${colors[type] || colors.blue}; text-transform: capitalize;">Activity Alert</div>
      <div>${msg}</div>
      <div class="notification-time">Just now</div>
    `;
    
    // Insert after title row
    parent.insertBefore(newNotif, parent.children[1]);

    const activeCount = parseInt(badge.textContent) || 0;
    badge.textContent = activeCount + 1;
    badge.classList.remove('hidden');
    
    safeCreateIcons();
  };


  // --- VIEW: WAREHOUSE MONITORING PORTAL ---
  const renderWarehouseDashboard = () => {
    const container = document.getElementById('warehouse-cards-container');
    container.innerHTML = '';

    warehouseData.forEach(wh => {
      let whState = 'Optimal';
      let whBadge = 'badge-success';
      let fillBg = 'bg-green';

      if (wh.capacity >= 90) {
        whState = 'Near Capacity';
        whBadge = 'badge-danger';
        fillBg = 'bg-danger';
      } else if (wh.capacity >= 75) {
        whState = 'High Vol';
        whBadge = 'badge-warning';
        fillBg = 'bg-warning';
      }

      const card = document.createElement('div');
      card.className = 'glass-panel glass-card warehouse-card glass-panel-hover';
      card.innerHTML = `
        <div class="card-header-flex" style="margin-bottom:0.25rem;">
          <h4 style="font-size: 1rem;">${wh.name}</h4>
          <span class="badge ${whBadge}">${whState}</span>
        </div>
        <span style="font-size: 0.75rem; color: var(--text-muted);"><i data-lucide="map-pin" style="width:12px; height:12px; vertical-align:middle; display:inline-block; margin-right:2px;"></i> ${wh.location}</span>

        <!-- Mini Grid mapping layout -->
        <div class="warehouse-map-visual">
          <div class="warehouse-grid-overlay" id="wh-overlay-${wh.id}">
            <!-- Cells generated below -->
          </div>
          <span style="font-size:0.65rem; color: var(--text-muted); position:absolute; bottom:2px; right:5px;">LOGISTICS FLOOR MAP</span>
        </div>

        <!-- Occupancy Bar -->
        <div class="warehouse-capacity-bar-wrapper">
          <div class="capacity-label-row">
            <span>Staged Space Utilization</span>
            <span style="font-weight:700; color: var(--text-primary);">${wh.capacity}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${fillBg}" style="width: ${wh.capacity}%;"></div>
          </div>
        </div>

        <!-- IoT Sensor outputs -->
        <div class="warehouse-telemetry">
          <div class="telemetry-item" title="Zone Average Temperature">
            <i data-lucide="thermometer"></i>
            <span>${wh.temp}°C</span>
          </div>
          <div class="telemetry-item" title="Zone Relative Humidity">
            <i data-lucide="droplet"></i>
            <span>${wh.humidity}% RH</span>
          </div>
          <div class="telemetry-item" title="Docked Shipping Carriers">
            <i data-lucide="truck"></i>
            <span>${wh.activeTrucks} Trucks</span>
          </div>
        </div>

        <button class="btn-secondary optimize-floor-btn" data-wh="${wh.id}" style="width: 100%; margin-top: 1.25rem; font-size: 0.8rem; justify-content:center;">
          <i data-lucide="sparkles" style="width: 14px; height: 14px;"></i>
          <span>Defragment Floor Space</span>
        </button>
      `;

      container.appendChild(card);

      // Populate mini layouts
      const overlay = document.getElementById(`wh-overlay-${wh.id}`);
      const cellCount = 32; // 8 x 4 grid
      const occupiedThreshold = wh.capacity / 100;

      for (let i = 0; i < cellCount; i++) {
        const cell = document.createElement('div');
        cell.className = 'warehouse-bay-cell';
        
        // Pseudo random seeding to represent packed layout
        const seed = Math.sin(i + wh.capacity) * 0.5 + 0.5;
        if (seed < occupiedThreshold) {
          cell.classList.add('occupied');
          if (seed > 0.88 * occupiedThreshold) {
            cell.classList.add('critical'); // Low stock item or warning item
          }
        }
        overlay.appendChild(cell);
      }
    });

    // Optimization triggers
    document.querySelectorAll('.optimize-floor-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const whId = btn.getAttribute('data-wh');
        optimizeWarehouseFlooring(whId, btn);
      });
    });

    safeCreateIcons();
  };

  const optimizeWarehouseFlooring = (whId, buttonElement) => {
    const wh = warehouseData.find(w => w.id === whId);
    if (!wh) return;

    // Loading Animation
    const spanText = buttonElement.querySelector('span');
    const originalText = spanText.textContent;
    spanText.textContent = "Compacting sectors...";
    buttonElement.disabled = true;

    const overlay = document.getElementById(`wh-overlay-${whId}`);
    const cells = overlay.querySelectorAll('.warehouse-bay-cell');
    
    // Visual flash defragmentation effect
    cells.forEach((cell, idx) => {
      setTimeout(() => {
        cell.style.opacity = '0.3';
        cell.style.transform = 'scale(0.8)';
      }, idx * 15);
    });

    setTimeout(() => {
      // Defragmentation completes: space gets compacted/grouped
      wh.capacity = Math.max(20, wh.capacity - 5); // Cleared storage congestion
      
      cells.forEach((cell, idx) => {
        setTimeout(() => {
          cell.style.opacity = '1';
          cell.style.transform = 'scale(1)';
          
          // Compaction clusters elements towards top left
          const newOccupancy = wh.capacity / 100;
          cell.classList.remove('occupied', 'critical');
          
          if ((idx / 32) < newOccupancy) {
            cell.classList.add('occupied');
            if (idx % 7 === 0) cell.classList.add('critical');
          }
        }, idx * 10);
      });

      setTimeout(() => {
        spanText.textContent = "Realigned Space";
        showToast('Floor Compaction Complete', `Optimized storage layout for ${wh.name}. 5% capacity defragmented.`, 'success');
        
        setTimeout(() => {
          renderWarehouseDashboard();
        }, 1500);
      }, cellCountAnimationDelay(cells.length));

    }, 800);
  };

  const cellCountAnimationDelay = (cellLength) => {
    return (cellLength * 10) + 200;
  };


  // --- VIEW: ORDER LOGISTICS MANAGEMENT ---
  const ordersTbody = document.getElementById('orders-table-body');
  const searchOrdersInput = document.getElementById('order-search-input');
  const orderTabs = document.getElementById('order-status-tabs');
  const activeOrdersCountLabel = document.getElementById('active-orders-count');

  let activeOrderStatusFilter = 'ALL';

  const renderOrdersTable = () => {
    ordersTbody.innerHTML = '';
    const q = searchOrdersInput.value.toLowerCase().trim();
    
    const filtered = ordersData.filter(o => {
      const matchesSearch = o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q);
      const matchesFilter = activeOrderStatusFilter === 'ALL' || o.status === activeOrderStatusFilter;
      return matchesSearch && matchesFilter;
    });

    activeOrdersCountLabel.textContent = `${filtered.length} Orders Loaded`;

    if (filtered.length === 0) {
      ordersTbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 2rem;">No shipments matches active logistics filters.</td></tr>`;
      return;
    }

    filtered.forEach(order => {
      let statusClass = 'badge-info';
      if (order.status === 'Pending') statusClass = 'badge-warning';
      else if (order.status === 'Packing') statusClass = 'badge-info';
      else if (order.status === 'Shipped') statusClass = 'badge-success'; // Or primary blue
      else if (order.status === 'Delivered') statusClass = 'badge-success';
      else if (order.status === 'Cancelled') statusClass = 'badge-danger';

      const orderVal = order.items.reduce((sum, item) => sum + (item.qty * item.price), 0);
      const itemsCount = order.items.reduce((sum, item) => sum + item.qty, 0);

      const tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      tr.innerHTML = `
        <td><strong>#${order.id}</strong></td>
        <td>${order.customer}</td>
        <td>${order.date}</td>
        <td>${itemsCount.toLocaleString()} units</td>
        <td>₹${orderVal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
        <td><span style="font-size:0.8rem; color:var(--text-secondary);">${order.destination}</span></td>
        <td><span class="badge ${statusClass}">${order.status}</span></td>
        <td>
          <button class="btn-secondary select-order-btn" data-id="${order.id}" style="padding: 0.35rem 0.65rem; font-size: 0.8rem; pointer-events:none;">
            <span>Track</span>
            <i data-lucide="chevron-right" style="width:12px; height:12px; margin-left: 2px;"></i>
          </button>
        </td>
      `;

      tr.addEventListener('click', () => openOrderDetailsDrawer(order.id));
      ordersTbody.appendChild(tr);
    });

    safeCreateIcons();
  };

  // Tab Filtering Events
  orderTabs.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', (e) => {
      orderTabs.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeOrderStatusFilter = btn.getAttribute('data-status');
      renderOrdersTable();
    });
  });

  searchOrdersInput.addEventListener('input', renderOrdersTable);

  // Drawer Interactions
  const orderDrawer = document.getElementById('order-details-drawer');
  const drawerCloseBtn = document.getElementById('drawer-close-trigger');
  const advanceStatusBtn = document.getElementById('btn-advance-status');
  const cancelOrderBtn = document.getElementById('btn-cancel-order');

  const openOrderDetailsDrawer = (orderId) => {
    selectedOrder = ordersData.find(o => o.id === orderId);
    if (!selectedOrder) return;

    // Header values
    document.getElementById('drawer-order-id').textContent = `Order #${selectedOrder.id}`;
    document.getElementById('drawer-customer-name').textContent = selectedOrder.customer;
    document.getElementById('drawer-customer-dest').textContent = selectedOrder.destination;

    // Status label
    const statusLabel = document.getElementById('drawer-order-status');
    statusLabel.textContent = selectedOrder.status;
    statusLabel.className = 'badge';
    
    let statusClass = 'badge-info';
    if (selectedOrder.status === 'Pending') statusClass = 'badge-warning';
    else if (selectedOrder.status === 'Packing') statusClass = 'badge-info';
    else if (selectedOrder.status === 'Shipped') statusClass = 'badge-success';
    else if (selectedOrder.status === 'Delivered') statusClass = 'badge-success';
    else if (selectedOrder.status === 'Cancelled') statusClass = 'badge-danger';
    statusLabel.classList.add(statusClass);

    // Items list
    const itemsTbody = document.getElementById('drawer-items-tbody');
    itemsTbody.innerHTML = '';
    let total = 0;
    
    selectedOrder.items.forEach(it => {
      const lineCost = it.qty * it.price;
      total += lineCost;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="padding: 0.5rem 0.75rem;">${it.name}</td>
        <td style="padding: 0.5rem 0.75rem; text-align: right;">${it.qty}</td>
        <td style="padding: 0.5rem 0.75rem; text-align: right;">$${(it.qty * it.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
      `;
      itemsTbody.appendChild(tr);
    });
    
    document.getElementById('drawer-order-total').textContent = `₹${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    // Build timeline details
    buildTimelineWidget();

    // Disable buttons if already cancelled or delivered
    if (selectedOrder.status === 'Delivered') {
      advanceStatusBtn.disabled = true;
      advanceStatusBtn.querySelector('span').textContent = 'Fulfillment Complete';
      cancelOrderBtn.disabled = true;
    } else if (selectedOrder.status === 'Cancelled') {
      advanceStatusBtn.disabled = true;
      advanceStatusBtn.querySelector('span').textContent = 'Order Cancelled';
      cancelOrderBtn.disabled = true;
    } else {
      advanceStatusBtn.disabled = false;
      advanceStatusBtn.querySelector('span').textContent = `Mark as ${getNextStatus(selectedOrder.status)}`;
      cancelOrderBtn.disabled = false;
    }

    orderDrawer.classList.add('open');
    safeCreateIcons();
  };

  const getNextStatus = (curr) => {
    const sequence = ['Pending', 'Packing', 'Shipped', 'Delivered'];
    const idx = sequence.indexOf(curr);
    if (idx !== -1 && idx < sequence.length - 1) {
      return sequence[idx + 1];
    }
    return '';
  };

  const buildTimelineWidget = () => {
    const timelineBox = document.getElementById('order-timeline-steps');
    timelineBox.innerHTML = '';

    selectedOrder.timeline.forEach((step, idx) => {
      let stepState = '';
      if (step.completed) stepState = 'completed';
      
      // If previous step is completed and this is not, mark this active
      const prevCompleted = idx === 0 || selectedOrder.timeline[idx - 1].completed;
      if (!step.completed && prevCompleted) {
        stepState = 'active';
      }

      const div = document.createElement('div');
      div.className = `timeline-step ${stepState}`;
      div.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-title">${step.title}</div>
        <div class="timeline-time">${step.time || (stepState === 'active' ? 'Action Pending' : '--')}</div>
      `;
      timelineBox.appendChild(div);
    });
  };

  // Close Drawer
  drawerCloseBtn.addEventListener('click', () => {
    orderDrawer.classList.remove('open');
    selectedOrder = null;
  });

  // Advance Status Click
  advanceStatusBtn.addEventListener('click', () => {
    if (!selectedOrder) return;
    const next = getNextStatus(selectedOrder.status);
    
    if (next) {
      selectedOrder.status = next;
      
      // Mark matching timeline step as completed
      const emptyIdx = selectedOrder.timeline.findIndex(s => !s.completed);
      if (emptyIdx !== -1) {
        const d = new Date();
        const dateString = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' + d.toTimeString().split(' ')[0].substring(0,5);
        selectedOrder.timeline[emptyIdx].completed = true;
        selectedOrder.timeline[emptyIdx].time = dateString;
      }

      // Re-trigger drawer view
      openOrderDetailsDrawer(selectedOrder.id);
      
      // Update global systems
      renderOrdersTable();
      renderDashboardMetrics();
      showToast('Order Status Advanced', `Order #${selectedOrder.id} advanced to ${next}.`, 'success');
    }
  });

  // Cancel order click
  cancelOrderBtn.addEventListener('click', () => {
    if (!selectedOrder) return;
    if (confirm("Are you sure you want to cancel this order?")) {
      selectedOrder.status = 'Cancelled';
      
      // Mark active steps as cancelled
      selectedOrder.timeline.forEach(s => {
        if (!s.completed) {
          s.time = "Cancelled";
        }
      });

      openOrderDetailsDrawer(selectedOrder.id);
      renderOrdersTable();
      renderDashboardMetrics();
      showToast('Order Cancelled', `Order #${selectedOrder.id} successfully cancelled. Reserved stocks restored.`, 'warning');
    }
  });


  // --- VIEW: REPORTING PORTAL ---
  const compileBtn = document.getElementById('generate-report-btn');
  const compileProgress = document.getElementById('report-compile-progress');
  const progressBar = document.getElementById('report-progress-bar');
  const progressText = document.getElementById('progress-text');
  const compiledView = document.getElementById('compiled-report-view');

  const reportTypeSelect = document.getElementById('report-type-select');
  const reportTimeframeSelect = document.getElementById('report-timeframe-select');
  const reportRegionSelect = document.getElementById('report-region-select');

  compileBtn.addEventListener('click', () => {
    compileBtn.disabled = true;
    compiledView.classList.add('hidden');
    compileProgress.classList.remove('hidden');
    
    // Simulated compilation logs
    const stages = [
      { prg: 10, msg: "Allocating AWS Athena computing queries..." },
      { prg: 35, msg: "Retrieving warehouse packaging receipt databases..." },
      { prg: 60, msg: "Executing regression algorithms for inventory velocity..." },
      { prg: 85, msg: "Aggregating financial ledger balances in RDS PostgreSQL..." },
      { prg: 100, msg: "Finalizing data grids and canvas models..." }
    ];

    stages.forEach((stg, i) => {
      setTimeout(() => {
        progressBar.style.width = `${stg.prg}%`;
        progressText.textContent = stg.msg;
        
        if (stg.prg === 100) {
          setTimeout(() => {
            compileProgress.classList.add('hidden');
            compileBtn.disabled = false;
            displayCompiledReport();
          }, 400);
        }
      }, i * 700);
    });
  });

  const displayCompiledReport = () => {
    if (typeof Chart === 'undefined') { console.warn('Chart.js not loaded.'); return; }
    const repType = reportTypeSelect.value;
    const timeframe = reportTimeframeSelect.value;
    const region = reportRegionSelect.value;

    const reportTitle = document.getElementById('report-title-display');
    const rowLabel = document.getElementById('report-rows-count');
    const varLabel = document.getElementById('report-variance');
    const textPara = document.getElementById('report-insight-para');
    
    const d = new Date();
    document.getElementById('report-timestamp').textContent = d.toLocaleString();

    // Chart customization based on choices
    let chartLabels = [];
    let chartData = [];
    let datasetLabel = '';

    if (repType === 'sales') {
      reportTitle.innerHTML = `<i data-lucide="line-chart"></i> Channel Sales Audit (${timeframe.toUpperCase()})`;
      rowLabel.textContent = "24,845 records";
      varLabel.textContent = "+1.8% Variance";
      datasetLabel = 'Total Sales Value (₹)';
      
      chartLabels = ['Region East', 'Region West', 'Region Central', 'Region South'];
      chartData = region === 'all' ? [450000, 310000, 240000, 180000] : getRegionalMockSales(region);
      
      textPara.innerHTML = `<strong>Logistics Audit Summary:</strong> Channel Sales distribution shows solid performance across channels. ${region === 'all' ? 'US-East Logistics leads operations with 42.5% share.' : 'Audit shows balanced order throughput values corresponding to warehouse footprint.'}`;
    } 
    else if (repType === 'inventory') {
      reportTitle.innerHTML = `<i data-lucide="container"></i> Warehouse Inventory Velocity`;
      rowLabel.textContent = "8,120 rows";
      varLabel.textContent = "-0.4% discrepancy";
      datasetLabel = 'Avg Stock Turn Days';
      
      chartLabels = ['Fresh Veg', 'Dairy & Eggs', 'Bakery Fresh', 'Frozen Food', 'Grains'];
      chartData = [8.4, 12.2, 3.1, 24.5, 30.1];
      
      textPara.innerHTML = `<strong>Inventory Rotation Insights:</strong> Bakery items show maximum velocity (3.1 days turnover cycle), while bulk Grains average 30.1 days. Safe margins are sustained. Suggest optimizing cold freezer storage occupancy.`;
    } 
    else {
      reportTitle.innerHTML = `<i data-lucide="clock"></i> Carrier Transport SLA Fulfillment`;
      rowLabel.textContent = "142,500 dispatches";
      varLabel.textContent = "+98.2% Compliance";
      datasetLabel = 'On-Time Percentage (%)';
      
      chartLabels = ['UPS Ground', 'FedEx FMCG', 'DHL Logistics', 'GroceryNow Fleet'];
      chartData = [94.2, 95.8, 91.5, 99.1];
      
      textPara.innerHTML = `<strong>Carrier SLA Metrics:</strong> Private GroceryNow Truck fleet shows peak reliability at 99.1% on-time arrivals. DHL Logistics has dropped slightly due to port congestion. Route optimizations active.`;
    }

    compiledView.classList.remove('hidden');
    safeCreateIcons();

    // Initialize/Update Report Chart
    const themeConf = chartThemeColors[currentTheme];
    const repCtx = document.getElementById('reportingPortalChart').getContext('2d');
    
    if (chartsStore['reporting']) chartsStore['reporting'].destroy();

    chartsStore['reporting'] = new Chart(repCtx, {
      type: 'bar',
      data: {
        labels: chartLabels,
        datasets: [{
          label: datasetLabel,
          data: chartData,
          backgroundColor: ['#2563eb', '#10b981', '#06b6d4', '#f59e0b', '#8b5cf6'],
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: themeConf.text } }
        },
        scales: {
          x: { grid: { color: themeConf.grid }, ticks: { color: themeConf.text } },
          y: { grid: { color: themeConf.grid }, ticks: { color: themeConf.text } }
        }
      }
    });
  };

  const getRegionalMockSales = (reg) => {
    if (reg === 'east') return [450000, 0, 0, 0];
    if (reg === 'west') return [0, 310000, 0, 0];
    if (reg === 'central') return [0, 0, 240000, 0];
    return [0, 0, 0, 180000];
  };

  // Simulated export actions
  document.getElementById('export-csv-btn').addEventListener('click', () => {
    alert("System CSV compile success! Download package queued: GroceryNow_Audit_CSV.csv (24.8 KB)");
  });

  document.getElementById('export-pdf-btn').addEventListener('click', () => {
    alert("System PDF print layout success! Dispatching download file: GroceryNow_Audit_Report.pdf (1.2 MB)");
  });


  // --- VIEW: EXECUTIVE INSIGHTS FORECAST ---
  const initializeExecutiveCharts = () => {
    if (typeof Chart === 'undefined') { console.warn('Chart.js not loaded.'); return; }
    const themeConf = chartThemeColors[currentTheme];
    const execCtx = document.getElementById('executiveForecastChart').getContext('2d');
    
    if (chartsStore['forecast']) chartsStore['forecast'].destroy();

    chartsStore['forecast'] = new Chart(execCtx, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul (F)', 'Aug (F)', 'Sep (F)', 'Oct (F)', 'Nov (F)', 'Dec (F)'],
        datasets: [
          {
            label: 'Actual Revenue (₹)',
            data: [920000, 980000, 1050000, 990000, 1180000, 1248500, null, null, null, null, null, null],
            borderColor: '#2563eb',
            backgroundColor: 'transparent',
            borderWidth: 3,
            tension: 0.1
          },
          {
            label: 'Predictive Pipeline (ARIMA Algorithm)',
            data: [null, null, null, null, null, 1248500, 1310000, 1360000, 1420000, 1490000, 1550000, 1680000],
            borderColor: '#10b981',
            backgroundColor: 'transparent',
            borderWidth: 3,
            borderDash: [6, 6],
            tension: 0.2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: themeConf.text } }
        },
        scales: {
          x: { grid: { color: themeConf.grid }, ticks: { color: themeConf.text } },
          y: { grid: { color: themeConf.grid }, ticks: { color: themeConf.text } }
        }
      }
    });
  };


  // --- VIEW: AWS COST CALCULATOR ---
  const orderSlider = document.getElementById('slider-orders');
  const storageSlider = document.getElementById('slider-storage');
  const toggleHa = document.getElementById('toggle-ha');
  const toggleNetwork = document.getElementById('toggle-network');
  const supportTierSelect = document.getElementById('aws-support-tier');

  const orderValLabel = document.getElementById('slider-orders-val');
  const storageValLabel = document.getElementById('slider-storage-val');

  const initializeAwsCalculator = () => {
    // Initial cost assessment
    calculateAwsCosts();

    // Attach slider event inputs
    orderSlider.addEventListener('input', () => {
      orderValLabel.textContent = `${parseInt(orderSlider.value).toLocaleString()} / day`;
      calculateAwsCosts();
    });

    storageSlider.addEventListener('input', () => {
      storageValLabel.textContent = `${storageSlider.value} TB`;
      calculateAwsCosts();
    });

    toggleHa.addEventListener('change', calculateAwsCosts);
    toggleNetwork.addEventListener('change', calculateAwsCosts);
    supportTierSelect.addEventListener('change', calculateAwsCosts);
  };

  const calculateAwsCosts = () => {
    const orders = parseInt(orderSlider.value);
    const storage = parseInt(storageSlider.value);
    const ha = toggleHa.checked;
    const net = toggleNetwork.checked;
    const tier = supportTierSelect.value;

    // Pricing formulas
    // Compute scales with throughput
    let computeCost = (orders / 10000) * 85; 
    
    // DB scales similarly. High Availability (Multi-AZ deployment) doubles database costs.
    let dbCost = (orders / 15000) * 110;
    if (ha) dbCost *= 2.0;

    // Storage cost (S3 standard pricing approx $0.023/GB, which is $23/TB, plus EBS provisioned volumes)
    let storageCost = (storage * 23) + (storage * 12); // Provisioned storage/backup snapshots

    // Network / CDN transfer fees
    let networkCost = 0;
    if (net) {
      networkCost = (orders / 1000) * 5.20; // CloudFront data transfer, NAT gateway
    }

    // Support pricing metrics
    let supportCost = 0;
    const subWorkloadCost = computeCost + dbCost + storageCost + networkCost;
    
    if (tier === 'developer') {
      supportCost = 29;
    } else if (tier === 'business') {
      supportCost = Math.max(100, subWorkloadCost * 0.1); // 10% of workload
    } else if (tier === 'enterprise') {
      supportCost = Math.max(1500, subWorkloadCost * 0.12); // 12% of workload with baseline $1,500
    }

    const totalCost = computeCost + dbCost + storageCost + networkCost + supportCost;

    // Update cost views
    document.getElementById('aws-total-monthly').textContent = '₹' + Math.round(totalCost).toLocaleString('en-US') + ' / mo';
    document.getElementById('breakdown-compute').textContent = '₹' + computeCost.toFixed(2);
    document.getElementById('breakdown-db').textContent = '₹' + dbCost.toFixed(2);
    document.getElementById('breakdown-storage').textContent = '₹' + storageCost.toFixed(2);
    document.getElementById('breakdown-network').textContent = '₹' + networkCost.toFixed(2);
    document.getElementById('breakdown-support').textContent = '₹' + supportCost.toFixed(2);

    // Update breakdown chart values
    updateAwsCostChart(computeCost, dbCost, storageCost, networkCost, supportCost);

    // Render Architecture recommendation lists
    updateArchRecommendations(orders, storage, ha);
  };

  const updateAwsCostChart = (comp, db, stor, net, supp) => {
    if (typeof Chart === 'undefined') { console.warn('Chart.js not loaded.'); return; }
    const themeConf = chartThemeColors[currentTheme];
    const costCtx = document.getElementById('awsCostBreakdownChart').getContext('2d');

    if (chartsStore['aws']) chartsStore['aws'].destroy();

    chartsStore['aws'] = new Chart(costCtx, {
      type: 'doughnut',
      data: {
        labels: ['Compute', 'Database', 'Storage', 'Network', 'TAM Support'],
        datasets: [{
          data: [comp, db, stor, net, supp],
          backgroundColor: ['#2563eb', '#10b981', '#06b6d4', '#f59e0b', '#8b5cf6'],
          borderColor: 'transparent',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { color: themeConf.text, font: { family: 'Plus Jakarta Sans', size: 10 } }
          }
        },
        cutout: '65%'
      }
    });
  };

  const updateArchRecommendations = (orders, storage, ha) => {
    const list = document.getElementById('aws-rec-list-container');
    list.innerHTML = '';

    let specStack = [];
    
    // Scale servers based on user sizing
    if (orders < 100000) {
      specStack.push({ icon: 'server', text: 'AWS Fargate (Serverless Containers) scaled between 2-8 tasks' });
      specStack.push({ icon: 'database', text: `RDS Aurora PostgreSQL Serverless v2 (${ha ? 'Multi-AZ Active' : 'Single Instance'})` });
    } else if (orders < 400000) {
      specStack.push({ icon: 'server', text: 'Amazon EKS (Kubernetes) running on 3x m6g.xlarge Spot/On-Demand Instances' });
      specStack.push({ icon: 'database', text: `Amazon RDS PostgreSQL (db.m6g.2xlarge Instance Class, ${ha ? 'Multi-AZ Deploy' : 'Single AZ'})` });
    } else {
      specStack.push({ icon: 'server', text: 'Amazon EKS Cluster with 3 Node Groups across multi-AZs, Auto Scaling Groups' });
      specStack.push({ icon: 'database', text: `Amazon Aurora PostgreSQL (db.r6g.4xlarge, Multi-AZ with Global Database Reader replica)` });
    }

    // Storage recommendations
    if (storage < 50) {
      specStack.push({ icon: 'hard-drive', text: 'S3 Standard storage with lifecycle rules transitioning logs to Glacier after 90 days' });
    } else {
      specStack.push({ icon: 'hard-drive', text: 'S3 Intelligent-Tiering to automate hot/cold access pricing, AWS Lake Formation active' });
    }

    // High availability additional suggestions
    if (ha) {
      specStack.push({ icon: 'check-square', text: 'Amazon ElastiCache Redis Cluster Multi-AZ enabled to speed up product lookup ledger caching' });
    } else {
      specStack.push({ icon: 'slash', text: 'Single cache node configured for dev purposes' });
    }

    // Render lists
    specStack.forEach(spec => {
      const li = document.createElement('li');
      li.innerHTML = `
        <i data-lucide="check-circle-2" style="width:14px; height:14px; color: var(--primary-green);"></i>
        <span>${spec.text}</span>
      `;
      list.appendChild(li);
    });

    safeCreateIcons();
  };

});
