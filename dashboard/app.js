/**
 * AntiGravity Restaurant Dashboard JavaScript
 * Handles API calls, charts, and UI interactions
 */

const API_BASE = 'http://localhost:5000/api';

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    loadDashboardData();
    updateTime();
    setInterval(updateTime, 1000);
    setInterval(refreshData, 30000); // Auto-refresh every 30 seconds
});

function updateTime() {
    const now = new Date();
    document.getElementById('current-time').textContent = now.toLocaleTimeString();
}

// ==================== NAVIGATION ====================

function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            
            // Update active nav
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            // Show section
            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.getElementById(`${section}-section`).classList.add('active');
            
            // Update title
            const titles = {
                overview: 'Dashboard Overview',
                orders: 'Order Management',
                menu: 'Menu Management',
                chat: 'Chat Test'
            };
            document.getElementById('page-title').textContent = titles[section] || 'Dashboard';
            
            // Load section data
            if (section === 'orders') loadAllOrders();
            if (section === 'menu') loadMenuItems();
        });
    });
}

// ==================== DATA LOADING ====================

async function loadDashboardData() {
    try {
        const response = await fetch(`${API_BASE}/dashboard/stats`);
        const data = await response.json();
        
        // Update stats
        document.getElementById('total-orders').textContent = data.stats.total_orders;
        document.getElementById('pending-orders').textContent = data.stats.pending_orders;
        document.getElementById('completed-orders').textContent = data.stats.completed_orders;
        document.getElementById('cancelled-orders').textContent = data.stats.cancelled_orders;
        document.getElementById('total-revenue').textContent = `Rs. ${data.stats.total_revenue.toFixed(0)}`;
        
        // Update charts
        updateCategoryChart(data.category_stats);
        updateStatusChart(data.stats);
        
        // Update recent orders
        updateRecentOrders(data.recent_orders);
        
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
    }
}

async function loadAllOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders`);
        const data = await response.json();
        
        const tbody = document.getElementById('all-orders-body');
        tbody.innerHTML = data.orders.map(order => `
            <tr>
                <td>#${order.orderid}</td>
                <td>${order.item_name || 'Item'}</td>
                <td>${order.userdetail || 'N/A'}</td>
                <td>Rs. ${order.totalamount.toFixed(0)}</td>
                <td><span class="status-badge ${order.orderstatus}">${order.orderstatus}</span></td>
                <td>${order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}</td>
                <td>
                    ${order.orderstatus === 'Pending' ? `
                        <button class="action-btn deliver" onclick="updateOrderStatus(${order.orderid}, 'Delivered')">✓ Deliver</button>
                        <button class="action-btn cancel" onclick="updateOrderStatus(${order.orderid}, 'Cancelled')">✗ Cancel</button>
                    ` : ''}
                </td>
            </tr>
        `).join('');
        
    } catch (error) {
        console.error('Failed to load orders:', error);
    }
}

async function loadMenuItems() {
    try {
        const response = await fetch(`${API_BASE}/menu`);
        const data = await response.json();
        
        const grid = document.getElementById('menu-grid');
        grid.innerHTML = data.items.map(item => `
            <div class="menu-item-card">
                <h4>${item.item}</h4>
                <div class="category">${item.category}</div>
                <div class="price">Rs. ${item.price.toFixed(0)}</div>
                <p class="description">${item.item_detail || 'No description'}</p>
                <div class="actions">
                    <button class="action-btn edit" onclick="editMenuItem(${item.id})">Edit</button>
                    <button class="action-btn delete" onclick="deleteMenuItem(${item.id})">Delete</button>
                </div>
            </div>
        `).join('');
        
    } catch (error) {
        console.error('Failed to load menu:', error);
    }
}

function updateRecentOrders(orders) {
    const tbody = document.getElementById('recent-orders-body');
    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order.orderid}</td>
            <td>${order.item_name || 'Item'}</td>
            <td>Rs. ${order.totalamount.toFixed(0)}</td>
            <td><span class="status-badge ${order.orderstatus}">${order.orderstatus}</span></td>
            <td>
                ${order.orderstatus === 'Pending' ? `
                    <button class="action-btn deliver" onclick="updateOrderStatus(${order.orderid}, 'Delivered')">✓</button>
                    <button class="action-btn cancel" onclick="updateOrderStatus(${order.orderid}, 'Cancelled')">✗</button>
                ` : '-'}
            </td>
        </tr>
    `).join('');
}

// ==================== CHARTS ====================

let categoryChart = null;
let statusChart = null;

function updateCategoryChart(categoryStats) {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    if (categoryChart) categoryChart.destroy();
    
    const labels = categoryStats.map(c => c.category);
    const data = categoryStats.map(c => c.count);
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels.length ? labels : ['No Data'],
            datasets: [{
                data: data.length ? data : [1],
                backgroundColor: ['#6c5ce7', '#00cec9', '#00b894', '#fdcb6e', '#e17055'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#a0a0b0' }
                }
            }
        }
    });
}

function updateStatusChart(stats) {
    const ctx = document.getElementById('statusChart').getContext('2d');
    
    if (statusChart) statusChart.destroy();
    
    statusChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Pending', 'Completed', 'Cancelled'],
            datasets: [{
                label: 'Orders',
                data: [stats.pending_orders, stats.completed_orders, stats.cancelled_orders],
                backgroundColor: ['#fdcb6e', '#00b894', '#e17055'],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: '#2d2d4a' },
                    ticks: { color: '#a0a0b0' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#a0a0b0' }
                }
            }
        }
    });
}

// ==================== ORDER ACTIONS ====================

async function updateOrderStatus(orderId, status) {
    try {
        await fetch(`${API_BASE}/orders/${orderId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderstatus: status })
        });
        
        refreshData();
        loadAllOrders();
        
    } catch (error) {
        console.error('Failed to update order:', error);
    }
}

function filterOrders() {
    const filter = document.getElementById('status-filter').value;
    const rows = document.querySelectorAll('#all-orders-body tr');
    
    rows.forEach(row => {
        const status = row.querySelector('.status-badge')?.textContent;
        row.style.display = (filter === 'all' || status === filter) ? '' : 'none';
    });
}

// ==================== MENU ACTIONS ====================

let menuItems = [];

function showAddItemModal() {
    document.getElementById('modal-title').textContent = 'Add Menu Item';
    document.getElementById('item-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('item-modal').classList.add('show');
}

async function editMenuItem(id) {
    try {
        const response = await fetch(`${API_BASE}/menu/${id}`);
        const item = await response.json();
        
        document.getElementById('modal-title').textContent = 'Edit Menu Item';
        document.getElementById('item-id').value = item.id;
        document.getElementById('item-name').value = item.item;
        document.getElementById('item-price').value = item.price;
        document.getElementById('item-category').value = item.category;
        document.getElementById('item-detail').value = item.item_detail || '';
        
        document.getElementById('item-modal').classList.add('show');
        
    } catch (error) {
        console.error('Failed to load item:', error);
    }
}

async function saveMenuItem(e) {
    e.preventDefault();
    
    const id = document.getElementById('item-id').value;
    const data = {
        item: document.getElementById('item-name').value,
        price: parseFloat(document.getElementById('item-price').value),
        category: document.getElementById('item-category').value,
        item_detail: document.getElementById('item-detail').value
    };
    
    try {
        if (id) {
            await fetch(`${API_BASE}/menu/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else {
            await fetch(`${API_BASE}/menu`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        }
        
        closeModal();
        loadMenuItems();
        
    } catch (error) {
        console.error('Failed to save item:', error);
    }
}

async function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
        await fetch(`${API_BASE}/menu/${id}`, { method: 'DELETE' });
        loadMenuItems();
    } catch (error) {
        console.error('Failed to delete item:', error);
    }
}

function closeModal() {
    document.getElementById('item-modal').classList.remove('show');
}

// ==================== CHAT ====================

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addChatMessage(message, 'user');
    input.value = '';
    
    try {
        const response = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, user_id: 'dashboard_user' })
        });
        
        const data = await response.json();
        addChatMessage(data.response, 'bot');
        
        // Refresh data if order was placed/cancelled
        if (['order_placement', 'order_cancellation'].includes(data.intent)) {
            setTimeout(refreshData, 500);
        }
        
    } catch (error) {
        addChatMessage('Sorry, I could not process your request. Please try again.', 'bot');
    }
}

function addChatMessage(content, type) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `message ${type}`;
    div.innerHTML = `<span class="message-content">${content.replace(/\n/g, '<br>')}</span>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function handleChatKeypress(e) {
    if (e.key === 'Enter') sendChatMessage();
}

// ==================== UTILITY ====================

function refreshData() {
    loadDashboardData();
    const activeSection = document.querySelector('.nav-item.active')?.dataset.section;
    if (activeSection === 'orders') loadAllOrders();
    if (activeSection === 'menu') loadMenuItems();
}
