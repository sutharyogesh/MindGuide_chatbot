// Dashboard JavaScript - Charts and Analytics

let moodChart, moodPieChart;
let dashboardData = {};

// Load dashboard data
async function loadDashboardData() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('/api/dashboard/stats', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            dashboardData = data;
            updateStatsCards(data);
        } else {
            console.error('Failed to load dashboard data');
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

// Update statistics cards
function updateStatsCards(data) {
    document.getElementById('totalCheckins').textContent = data.total_checkins || 0;
    document.getElementById('avgMood').textContent = data.avg_mood_score?.toFixed(1) || '0.0';
    document.getElementById('currentStreak').textContent = data.current_streak || 0;
    document.getElementById('lastCheckin').textContent = data.last_checkin ? 
        formatTimeAgo(data.last_checkin) : 'Never';
}

// Load charts
async function loadCharts() {
    const timeRange = document.getElementById('timeRange').value;
    
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`/api/dashboard/mood-trends?days=${timeRange}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            createMoodChart(data);
            createMoodPieChart(data);
        } else {
            console.error('Failed to load mood trends');
        }
    } catch (error) {
        console.error('Error loading mood trends:', error);
    }
}

// Create mood line chart
function createMoodChart(data) {
    const ctx = document.getElementById('moodChart').getContext('2d');
    
    if (moodChart) {
        moodChart.destroy();
    }
    
    const labels = data.map(item => formatDate(item.date));
    const scores = data.map(item => item.mood_score);
    
    moodChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Mood Score',
                data: scores,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#667eea',
                    borderWidth: 1,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Mood Score: ${context.parsed.y}/10`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 10,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    ticks: {
                        stepSize: 2
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Create mood pie chart
function createMoodPieChart(data) {
    const ctx = document.getElementById('moodPieChart').getContext('2d');
    
    if (moodPieChart) {
        moodPieChart.destroy();
    }
    
    // Group data by mood categories
    const moodCounts = {
        'Happy': 0,
        'Good': 0,
        'Neutral': 0,
        'Sad': 0,
        'Anxious': 0
    };
    
    data.forEach(item => {
        const score = item.mood_score;
        if (score >= 8) moodCounts['Happy']++;
        else if (score >= 6) moodCounts['Good']++;
        else if (score >= 4) moodCounts['Neutral']++;
        else if (score >= 2) moodCounts['Sad']++;
        else moodCounts['Anxious']++;
    });
    
    const labels = Object.keys(moodCounts).filter(key => moodCounts[key] > 0);
    const values = labels.map(label => moodCounts[label]);
    
    moodPieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#43e97b',
                    '#4facfe',
                    '#fa709a',
                    '#f5576c',
                    '#667eea'
                ],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '60%'
        }
    });
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('/api/dashboard/recent-activity', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayRecentActivity(data);
        } else {
            console.error('Failed to load recent activity');
        }
    } catch (error) {
        console.error('Error loading recent activity:', error);
    }
}

// Display recent activity
function displayRecentActivity(activities) {
    const container = document.getElementById('recentActivity');
    
    if (activities.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-inbox fa-2x text-muted"></i>
                <p class="text-muted mt-2">No recent activity</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = activities.map(activity => `
        <div class="activity-item ${activity.type}-activity fade-in">
            <div class="activity-icon bg-${getActivityColor(activity.type)}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-content">
                <h6>${activity.title}</h6>
                <small class="text-muted">${activity.description}</small>
            </div>
            <div class="activity-time">
                ${formatTimeAgo(activity.created_at)}
            </div>
        </div>
    `).join('');
}

// Load achievements
async function loadAchievements() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch('/api/dashboard/achievements', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            displayAchievements(data);
        } else {
            console.error('Failed to load achievements');
        }
    } catch (error) {
        console.error('Error loading achievements:', error);
    }
}

// Display achievements
function displayAchievements(achievements) {
    const container = document.getElementById('achievements');
    
    if (achievements.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4">
                <i class="fas fa-trophy fa-2x text-muted"></i>
                <p class="text-muted mt-2">No achievements yet</p>
                <small class="text-muted">Keep using the app to earn badges!</small>
            </div>
        `;
        return;
    }
    
    container.innerHTML = achievements.map(badge => `
        <div class="badge-item ${badge.earned ? 'earned' : ''} fade-in">
            <div class="badge-icon">
                <i class="fas fa-${badge.icon}"></i>
            </div>
            <div class="badge-content">
                <h6>${badge.name}</h6>
                <small>${badge.description}</small>
            </div>
        </div>
    `).join('');
}

// Mood checkin functionality
document.addEventListener('DOMContentLoaded', function() {
    // Mood selector
    const moodButtons = document.querySelectorAll('.mood-btn');
    const selectedMood = document.getElementById('selectedMood');
    const selectedScore = document.getElementById('selectedScore');
    const saveMoodBtn = document.getElementById('saveMoodBtn');
    
    moodButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            moodButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Set selected mood and score
            selectedMood.value = this.dataset.mood;
            selectedScore.value = this.dataset.score;
            
            // Enable save button
            saveMoodBtn.disabled = false;
        });
    });
    
    // Save mood form
    document.getElementById('moodCheckinForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const moodData = {
            mood: formData.get('mood'),
            mood_score: parseInt(formData.get('mood_score')),
            notes: formData.get('notes')
        };
        
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch('/api/mood/checkin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(moodData)
            });
            
            if (response.ok) {
                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('moodCheckinModal'));
                modal.hide();
                
                // Reset form
                this.reset();
                moodButtons.forEach(btn => btn.classList.remove('active'));
                saveMoodBtn.disabled = true;
                
                // Reload dashboard data
                loadDashboardData();
                loadCharts();
                loadRecentActivity();
                
                // Show success message
                showToast('Mood logged successfully!', 'success');
            } else {
                showToast('Failed to log mood. Please try again.', 'error');
            }
        } catch (error) {
            console.error('Error logging mood:', error);
            showToast('An error occurred. Please try again.', 'error');
        }
    });
    
    // Time range change
    document.getElementById('timeRange').addEventListener('change', loadCharts);
});

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
}

function getActivityColor(type) {
    const colors = {
        'mood': 'primary',
        'assessment': 'success',
        'chat': 'info'
    };
    return colors[type] || 'secondary';
}

function getActivityIcon(type) {
    const icons = {
        'mood': 'heart',
        'assessment': 'clipboard-check',
        'chat': 'comments'
    };
    return icons[type] || 'circle';
}

function showToast(message, type = 'info') {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : 'success'} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    // Add to toast container or create one
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    toastContainer.appendChild(toast);
    
    // Show toast
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Remove after hide
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}