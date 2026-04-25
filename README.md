# 💰 Household Expense Tracker

A simple, modern web application for tracking household expenses. Built with vanilla HTML, CSS, and JavaScript with LocalStorage for data persistence.

## Features

- ✅ Track monthly expenses across multiple categories
- ✅ Add, edit, and delete expenses
- ✅ Manage custom expense categories
- ✅ View consolidated summary across all months
- ✅ Visual charts (monthly trends and category breakdown)
- ✅ Export data to JSON or CSV
- ✅ Import data from JSON backup
- ✅ Responsive design (works on mobile and desktop)
- ✅ No server required - runs entirely in the browser

## Getting Started

### Installation

1. Download or clone this repository
2. Open `index.html` in a modern web browser
3. Start tracking your expenses!

No installation, build tools, or dependencies required.

### Browser Requirements

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

The application requires LocalStorage support.

## Usage Guide

### Adding Expenses

1. Navigate to the **Monthly View** tab
2. Fill in the expense form:
   - **Date**: Select the expense date (cannot be in the future)
   - **Category**: Choose from available categories
   - **Amount**: Enter the expense amount (minimum $0.01)
   - **Description**: Optional description (max 200 characters)
3. Click **Add Expense**

### Viewing Expenses

- Use the **← →** buttons to navigate between months
- The table shows all expenses for the selected month
- Monthly total is displayed at the bottom

### Editing Expenses

1. Click the **Edit** button next to an expense
2. The form will populate with the expense data
3. Make your changes and click **Update Expense**
4. Click **Cancel** to exit edit mode without saving

### Deleting Expenses

1. Click the **Delete** button next to an expense
2. Confirm the deletion

### Managing Categories

1. Navigate to the **Settings** tab
2. View all existing categories
3. To add a category:
   - Enter the category name
   - Click **Add Category**
4. To delete a category:
   - Click the **×** button next to the category
   - Note: Categories used in expenses cannot be deleted

**Default Categories:**

- EMI
- Rent
- Electricity
- Water
- Internet

### Viewing Summary and Charts

1. Navigate to the **Consolidated** tab
2. View the summary table showing:
   - Monthly totals by category
   - Total expenses per month
   - Grand total across all months
3. View charts:
   - **Monthly Expense Trend**: Line chart showing spending over time
   - **Category Breakdown**: Pie chart showing current month's expenses by category

### Exporting Data

1. Navigate to the **Settings** tab
2. Click **Export Data (JSON)** for a complete backup
3. Click **Export Data (CSV)** for a spreadsheet-compatible format
4. Files will download automatically

### Importing Data

1. Navigate to the **Settings** tab
2. Click **Import Data**
3. Select a previously exported JSON file
4. Data will be merged with existing data (no duplicates)

### Clearing All Data

1. Navigate to the **Settings** tab
2. Click **Clear All Data**
3. Confirm twice (this action cannot be undone)
4. All expenses and custom categories will be deleted
5. Default categories will be restored

## Data Storage

- All data is stored locally in your browser using LocalStorage
- Data persists between sessions
- Maximum storage: ~5-10MB (browser dependent)
- Estimated capacity: ~10,000 expense entries
- **Important**: Data is stored per browser/device. To share data between devices, use the export/import feature

## Tips

- **Regular Backups**: Export your data regularly to avoid data loss
- **Browser Data**: Clearing browser data will delete all expenses
- **Multiple Users**: If multiple household members use the same device/browser, they will share the same dataset
- **Mobile Access**: The app is fully responsive and works on mobile devices

## File Structure

```
household-expense-tracker/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Application styles
├── js/
│   ├── app.js          # Main application logic
│   ├── storage.js      # LocalStorage management
│   ├── expenses.js     # Expense CRUD operations
│   ├── categories.js   # Category management
│   ├── charts.js       # Chart rendering
│   └── utils.js        # Utility functions
└── README.md           # This file
```

## Technical Details

### Technologies Used

- **HTML5**: Structure and semantics
- **CSS3**: Styling and responsive design
- **Vanilla JavaScript (ES6+)**: Application logic
- **Chart.js**: Data visualization (loaded via CDN)
- **LocalStorage API**: Client-side data persistence

### Data Models

**Expense:**

```javascript
{
  id: "unique-id",
  date: "2025-01-15",
  category: "Rent",
  amount: 1500.00,
  description: "Monthly rent",
  month: "2025-01"
}
```

**Category:**

```javascript
{
  id: "unique-id",
  name: "Rent",
  createdAt: "2025-01-01"
}
```

## Troubleshooting

### Data not saving

- Check if LocalStorage is enabled in your browser
- Check if you have sufficient storage space
- Try exporting data and clearing browser cache

### Charts not displaying

- Ensure you have an internet connection (Chart.js loads from CDN)
- Try refreshing the page
- Check browser console for errors

### Import not working

- Ensure the file is a valid JSON export from this application
- Check that the file is not corrupted
- Try exporting a new backup and importing it

## Future Enhancements

Potential features for future versions:

- Budget planning and alerts
- Recurring expense templates
- Multi-currency support
- Dark mode theme
- PWA support for offline access
- Cloud sync with Firebase/Supabase
- PDF export for reports
- Advanced filtering and search

## License

This project is open source and available for personal and commercial use.

## Support

For issues or questions, please refer to the documentation above or check the browser console for error messages.

---

**Version**: 1.0  
**Last Updated**: January 2025
