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

> **💡 Pro Tip**: Use the included `configure.sh` script for automated setup! It will guide you through the entire configuration process and replace all placeholders with your actual values.

### Prerequisites

- Google account with access to Google Sheets and Google Apps Script
- Basic familiarity with Google Workspace tools
- macOS, Linux, or Windows with bash/WSL (for the configuration script)

### Easy Configuration (Recommended)

This project includes an automated configuration script that will guide you through setup and replace all placeholders with your actual values.

1. **Clone or download this repository**
2. **Run the configuration script**:
   ```bash
   chmod +x configure.sh
   ./configure.sh
   ```
3. **Follow the prompts** - the script will:
   - Optionally open relevant Google services in your browser
   - Ask for your Google Sheet ID, Apps Script ID, and other details
   - Replace all `<<PLACEHOLDERS>>` in the code with your actual values
   - Create backup files of the originals

4. **Deploy to Google Apps Script** (instructions provided after configuration)

### Manual Configuration

If you prefer to configure manually, look for placeholders in the format `<<PLACEHOLDER_NAME>>` throughout the codebase:

- `<<GOOGLE_SHEET_ID>>` in `Code.js`
- `<<CALENDAR_ID>>` in `Code.js` (optional)
- `<<BACKUP_FOLDER_ID>>` in `Code.js` (optional)
- `<<TIMEZONE>>` in `appscript.json` (defaults to Europe/London)
- `<<AUTHOR_NAME>>`, `<<AUTHOR_EMAIL>>`, `<<GITHUB_USERNAME>>` in `package.json`
- `<<GOOGLE_APPS_SCRIPT_ID>>` in `package.json`

### Manual Installation Steps

If you're not using the configuration script, follow these detailed steps:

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
   - Replace `<<GOOGLE_SHEET_ID>>` in `Code.js` with your Google Sheet ID
   - Optionally replace `<<CALENDAR_ID>>` and `<<BACKUP_FOLDER_ID>>` in `Code.js`
   - Replace `<<TIMEZONE>>` in `appscript.json` with your timezone (default: Europe/London)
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
3. If using the configuration script: enter the Calendar ID when prompted
4. If configuring manually: replace `<<CALENDAR_ID>>` in `Code.js`
5. Re-deploy the web app
6. Add the calendar scope to `appscript.json`:
   ```json
   "oauthScopes": [
     "https://www.googleapis.com/auth/script.external_request",
     "https://www.googleapis.com/auth/spreadsheets",
     "https://www.googleapis.com/auth/drive.file",
     "https://www.googleapis.com/auth/calendar"
   ]
   ```

## ⚙️ Configuration

### Automated Configuration Script

The included `configure.sh` script provides an interactive setup process:

```bash
chmod +x configure.sh
./configure.sh
```

**What the script does:**
- Prompts for all required configuration values
- Optionally opens relevant Google services in your browser
- Replaces all placeholders with your actual values using sed
- Creates backup copies of original files
- Provides clear next steps for deployment

**What you'll need:**
- Google Sheet ID (from your spreadsheet URL)
- Google Apps Script ID (from script.google.com URL after creating your project)
- Your name and email for package.json
- Your GitHub username (for repository URLs)
- Your timezone (defaults to Europe/London if not specified)
- Optional: Calendar ID for Google Calendar integration
- Optional: Google Drive folder ID for CSV backups

### Placeholder System

Before configuration, the codebase contains placeholders in the format `<<PLACEHOLDER_NAME>>`:

| Placeholder | File | Purpose |
|-------------|------|---------|
| `<<GOOGLE_SHEET_ID>>` | Code.js | Your Google Sheets spreadsheet ID |
| `<<CALENDAR_ID>>` | Code.js | Optional Google Calendar ID for event sync |
| `<<BACKUP_FOLDER_ID>>` | Code.js | Optional Google Drive folder for CSV backups |
| `<<TIMEZONE>>` | appscript.json | Your timezone (default: Europe/London) |
| `<<AUTHOR_NAME>>` | package.json | Your full name |
| `<<AUTHOR_EMAIL>>` | package.json | Your email address |
| `<<GITHUB_USERNAME>>` | package.json, CHANGELOG.md | Your GitHub username |
| `<<GOOGLE_APPS_SCRIPT_ID>>` | package.json | Your Apps Script project ID |

### Manual Configuration

If you prefer to configure manually, simply search for `<<` in your editor and replace each placeholder with the appropriate value.

### Manifest (`appsscript.json`)

After configuration, your manifest will look like this:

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
  ]
}
```

**Note:** Before configuration, `timeZone` will show `<<TIMEZONE>>`. Add additional scopes manually if enabling optional features like calendar integration.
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
