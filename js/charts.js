// Chart Rendering using Chart.js

let monthlyTrendChart = null;
let categoryPieChart = null;

/**
 * Initialize charts
 */
function initializeCharts() {
    // Destroy existing charts if they exist
    if (monthlyTrendChart) {
        monthlyTrendChart.destroy();
    }
    if (categoryPieChart) {
        categoryPieChart.destroy();
    }

    // Create new charts
    renderMonthlyTrendChart();
    renderCategoryPieChart();
}

/**
 * Render monthly expense trend chart (line chart)
 */
function renderMonthlyTrendChart() {
    const canvas = document.getElementById('monthly-trend-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const monthlyData = getMonthlyData();

    // Prepare data
    const labels = monthlyData.map(data => getMonthName(data.month));
    const data = monthlyData.map(data => data.total);

    // Handle empty data
    if (data.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '16px Arial';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'center';
        ctx.fillText('No data available', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Create chart
    monthlyTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monthly Expenses',
                data: data,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return 'Total: ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

/**
 * Render category breakdown pie chart for current month
 */
function renderCategoryPieChart() {
    const canvas = document.getElementById('category-pie-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const currentMonth = getCurrentMonth();
    const breakdown = getCategoryBreakdown(currentMonth);

    // Prepare data
    const labels = Object.keys(breakdown);
    const data = Object.values(breakdown);

    // Handle empty data
    if (data.length === 0 || data.every(val => val === 0)) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '16px Arial';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'center';
        ctx.fillText('No data for current month', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Filter out zero values
    const filteredData = [];
    const filteredLabels = [];
    labels.forEach((label, index) => {
        if (data[index] > 0) {
            filteredLabels.push(label);
            filteredData.push(data[index]);
        }
    });

    // Color palette
    const colors = [
        'rgb(255, 99, 132)',
        'rgb(54, 162, 235)',
        'rgb(255, 205, 86)',
        'rgb(75, 192, 192)',
        'rgb(153, 102, 255)',
        'rgb(255, 159, 64)',
        'rgb(199, 199, 199)',
        'rgb(83, 102, 255)',
        'rgb(255, 99, 255)',
        'rgb(99, 255, 132)'
    ];

    // Create chart
    categoryPieChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: filteredLabels,
            datasets: [{
                data: filteredData,
                backgroundColor: colors.slice(0, filteredLabels.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'right'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return label + ': ' + formatCurrency(value) + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

/**
 * Update all charts with latest data
 */
function updateCharts() {
    initializeCharts();
}

/**
 * Update charts when consolidated view is shown
 */
function updateChartsOnViewChange() {
    // Small delay to ensure canvas is visible
    setTimeout(() => {
        updateCharts();
    }, 100);
}
