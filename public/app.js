// DOM Elements
const mainScreen = document.getElementById('mainScreen');
const dataScreen = document.getElementById('dataScreen');
const dateTimeModal = document.getElementById('dateTimeModal');
const atAirportBtn = document.getElementById('atAirportBtn');
const willBeAtAirportBtn = document.getElementById('willBeAtAirportBtn');
const dateTimeForm = document.getElementById('dateTimeForm');
const cancelBtn = document.getElementById('cancelBtn');
const nextBtn = document.getElementById('nextBtn');
const backBtn = document.getElementById('backBtn');
const peopleTableBody = document.getElementById('peopleTableBody');

// Status toggle elements (will be initialized when data screen is shown)
let statusToggle = null;
let statusSlider = null;
let panelName = null;
let panelStatus = null;
let panelTimeLanded = null;

// Track time landed
let timeLanded = null;

// Status configuration
const statusConfig = {
    'in-flight': { title: 'In Flight', icon: '✈️' },
    'landed': { title: 'Landed', icon: '🛬' },
    'looking-for-match': { title: 'Looking for Match', icon: '🔍' },
    'match-found': { title: 'Match Found', icon: '✅' }
};

let currentStatusIndex = 1; // Default to "Landed"
let statusToggleInitialized = false;

// Event Listeners
atAirportBtn.addEventListener('click', () => {
    // Set time landed to current timestamp
    timeLanded = new Date();
    showDataScreen();
});

willBeAtAirportBtn.addEventListener('click', () => {
    showDateTimeModal();
});

cancelBtn.addEventListener('click', () => {
    hideDateTimeModal();
});

dateTimeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // Get date and time from form
    const date = document.getElementById('arrivalDate').value;
    const time = document.getElementById('arrivalTime').value;
    
    if (date && time) {
        // Combine date and time into a Date object
        const dateTimeString = `${date}T${time}`;
        timeLanded = new Date(dateTimeString);
    }
    
    hideDateTimeModal();
    showDataScreen();
});

backBtn.addEventListener('click', () => {
    showMainScreen();
});

// Functions
function showDateTimeModal() {
    dateTimeModal.classList.add('active');
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('arrivalDate').setAttribute('min', today);
}

function hideDateTimeModal() {
    dateTimeModal.classList.remove('active');
    dateTimeForm.reset();
}

function showMainScreen() {
    mainScreen.style.display = 'block';
    dataScreen.style.display = 'none';
}

function showDataScreen() {
    mainScreen.style.display = 'none';
    dataScreen.style.display = 'block';
    loadPeopleData();
    initializeStatusToggle();
}

async function loadPeopleData() {
    try {
        const response = await fetch('/api/people');
        const people = await response.json();
        
        // Clear existing rows
        peopleTableBody.innerHTML = '';
        
        // Populate table
        people.forEach(person => {
            const row = document.createElement('tr');
            const status = person.status || 'landed';
            const statusInfo = statusConfig[status] || statusConfig['landed'];
            const isMatchFound = status === 'match-found';
            
            // Create status badge
            const statusBadge = `<span class="status-badge status-badge-${status}">${statusInfo.icon} ${statusInfo.title}</span>`;
            
            // Create request button
            const requestButton = isMatchFound 
                ? `<button class="btn-request btn-request-disabled" disabled>Request</button>`
                : `<button class="btn-request" data-person-id="${person.id}" data-person-name="${person.name}">Request</button>`;
            
            row.innerHTML = `
                <td>${person.name}</td>
                <td>${person.collegeClass}</td>
                <td>${person.timeLanded}</td>
                <td>${person.phoneNumber}</td>
                <td>${statusBadge}</td>
                <td>${requestButton}</td>
            `;
            peopleTableBody.appendChild(row);
        });
        
        // Add event listeners to request buttons
        attachRequestButtonListeners();
    } catch (error) {
        console.error('Error loading people data:', error);
        peopleTableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #999;">Error loading data</td></tr>';
    }
}

function attachRequestButtonListeners() {
    const requestButtons = document.querySelectorAll('.btn-request:not(.btn-request-disabled)');
    requestButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const personName = button.getAttribute('data-person-name');
            showNotification(`Contact request sent to ${personName}`);
        });
    });
}

// Close modal when clicking outside
dateTimeModal.addEventListener('click', (e) => {
    if (e.target === dateTimeModal) {
        hideDateTimeModal();
    }
});

// Format date and time to match table format (e.g., "2024-01-15 10:30 AM")
function formatDateTime(date) {
    if (!date) return '-';
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedHours = String(hours).padStart(2, '0');
    
    return `${year}-${month}-${day} ${formattedHours}:${minutes} ${ampm}`;
}

// Initialize status toggle
function initializeStatusToggle() {
    // Get elements when data screen is shown
    statusToggle = document.getElementById('statusToggle');
    statusSlider = document.getElementById('statusSlider');
    panelName = document.getElementById('panelName');
    panelStatus = document.getElementById('panelStatus');
    panelTimeLanded = document.getElementById('panelTimeLanded');
    
    // Query status items
    const items = document.querySelectorAll('.status-item');
    if (items.length === 0) return;
    
    // Only add listeners once
    if (!statusToggleInitialized && statusToggle) {
        // Use event delegation on the parent
        statusToggle.addEventListener('click', (e) => {
            const clickedItem = e.target.closest('.status-item');
            if (clickedItem) {
                const items = document.querySelectorAll('.status-item');
                const index = Array.from(items).indexOf(clickedItem);
                if (index !== -1) {
                    selectStatus(index);
                }
            }
        });
        statusToggleInitialized = true;
    }
    
    selectStatus(currentStatusIndex);
    updateTimeLanded();
}

function updateTimeLanded() {
    if (panelTimeLanded && timeLanded) {
        panelTimeLanded.textContent = formatDateTime(timeLanded);
    } else if (panelTimeLanded) {
        panelTimeLanded.textContent = '-';
    }
}

function selectStatus(index) {
    currentStatusIndex = index;
    const items = document.querySelectorAll('.status-item');
    
    if (items.length === 0) return;
    
    // Update active state
    items.forEach((item, i) => {
        item.classList.toggle('active', i === index);
    });
    
    // Move slider
    if (statusSlider) {
        statusSlider.className = `status-slider position-${index}`;
    }
    
    // Update right panel
    if (items[index] && panelStatus) {
        const statusKey = items[index].dataset.status;
        const status = statusConfig[statusKey];
        if (status) {
            panelStatus.textContent = status.title;
        }
    }
}

// Show notification
function showNotification(message) {
    const notificationContainer = document.getElementById('notificationContainer');
    if (!notificationContainer) return;
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    notificationContainer.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Initialize status toggle on page load (if data screen is visible)
if (dataScreen && dataScreen.style.display !== 'none') {
    initializeStatusToggle();
}

