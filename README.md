# Booking System

A minimal, serverless booking system built with Google Apps Script and Google Sheets. Perfect for cafés, restaurants, or any small business needing a simple reservation system.

## ✨ Features

- **Zero Infrastructure**: Runs entirely on Google's platform - no servers to maintain
- **Web Interface**: Clean, responsive UI accessible from any device
- **Conflict Detection**: Automatic detection of table/time overlaps
- **Concurrency Protection**: Race-condition protection via Google's LockService
- **Calendar Integration**: Optional Google Calendar sync for event mirroring
- **Automated Backups**: Nightly CSV backup to Google Drive
- **Low Maintenance**: Single-deployer setup with minimal ongoing maintenance

## 📁 Project Structure

```
├── appsscript.json     # Google Apps Script manifest
├── Code.js             # Server-side logic and API endpoints
├── Index.html          # Main UI shell
├── styles.css          # Styling for the web interface
└── views/
    ├── Form.html       # Booking creation/update form
    └── List.html       # Bookings table view
```

## 🚀 Quick Start

### Prerequisites

- Google account with access to Google Sheets and Google Apps Script
- Basic familiarity with Google Workspace tools

### Installation

1. **Create a Google Sheet**
   - Go to Google Sheets and create a new spreadsheet
   - Name it "Café Bookings" (or your preferred name)
   - Add an empty sheet named "bookings"
   - Copy the Sheet ID from the URL (the long string between `/d/` and `/edit`)

2. **Set up Google Apps Script**
   - Visit [script.google.com](https://script.google.com)
   - Click "New project"
   - Add the files from this repository with the exact same names
   - Paste the corresponding code into each file

3. **Configure the Application**
   - In `Code.js`, update `CONFIG.SHEET_ID` with your Google Sheet ID
   - Leave `CALENDAR_ID` empty for initial setup
   - Save all files

4. **Initial Authorization**
   - Run the `doGet` function once (it will fail but prompt for authorization)
   - Grant the necessary permissions
   - Optionally run `createNightlyTrigger()` for automated backups

5. **Deploy the Web App**
   - Go to Deploy → New deployment → Web app
   - Set "Execute as" to "User accessing the web app"
   - Set "Who has access" based on your needs:
     - For Google Workspace: "Your organization"
     - For personal use: "Anyone with Google account" (share script selectively)
   - Click "Deploy" and copy the web app URL

6. **Access Your Booking System**
   - Open the web app URL in your browser
   - Bookmark it for easy access

### Optional: Calendar Integration

1. Create a dedicated Google Calendar
2. Copy the Calendar ID from calendar settings
3. Update `CONFIG.CALENDAR_ID` in `Code.js`
4. Re-deploy the web app
5. Uncomment the calendar scope in `appsscript.json`

## ⚙️ Configuration

### Manifest (`appsscript.json`)

```json
{
  "timeZone": "Europe/London",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "webapp": {
    "executeAs": "USER_ACCESSING",
    "access": "DOMAIN"
  },
  "oauthScopes": [
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/drive.file"
    // Uncomment when enabling optional features:
    // ,"https://www.googleapis.com/auth/calendar"
    // ,"https://www.googleapis.com/auth/gmail.send"
  ]
}
```

**Important**: Adjust `webapp.access` to `"ANYONE"` if not using Google Workspace, then control access by sharing the script with specific users only.

## 📋 Usage Tips

**Start Simple**: Begin with calendar and email features commented out to minimize OAuth scopes. Enable them later when needed.

**Performance Considerations**:
- LockService protects against simultaneous writes
- Google Sheets is eventually consistent but sufficient for small-scale usage
- Keep total bookings under tens of thousands of rows
- Archive old bookings annually if needed

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Authentication errors** | Reduce OAuth scopes, re-deploy web app, ensure using deployment URL (not test URL) |
| **Calendar not updating** | Verify `CALENDAR_ID` is correct and script has calendar access |
| **Booking conflicts not detected** | Check that booking times are properly formatted and LockService is functioning |
| **UI not loading** | Ensure all HTML files are properly uploaded and named correctly |

## 🚀 Future Enhancements

- **Email Confirmations**: Enable Gmail scope and add `GmailApp.sendEmail()` functionality
- **Enhanced Features**: Per-table capacity limits and custom calendar colors
- **Data Migration**: CSV import/export for migration to PostgreSQL/SQLite
- **Access Control**: Role-based permissions to restrict cancellations/edits to staff
- **Progressive Web App**: Add manifest and service worker for offline functionality

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💬 Support

If you encounter issues or have questions:
1. Check the troubleshooting section above
2. Review Google Apps Script documentation
3. Open an issue in this repository
