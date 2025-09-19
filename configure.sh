#!/bin/bash

# Booking System Configuration Script
# This script prompts for real values and replaces placeholders in the codebase

set -e  # Exit on any error

echo "========================================"
echo "  Booking System Configuration Script"
echo "========================================"
echo
echo "This script will configure your booking system with your specific values."
echo "Please have the following information ready:"
echo "- Google Sheet ID (from the spreadsheet URL)"
echo "- Google Apps Script ID (from script.google.com URL)"
echo "- Your name and email"
echo "- Your GitHub username"
echo "- Your timezone (e.g., America/New_York, Asia/Tokyo)"
echo

# Function to prompt for input with validation
prompt_for_value() {
    local prompt="$1"
    local var_name="$2"
    local validation_regex="$3"
    local error_msg="$4"
    local value
    
    while true; do
        echo -n "$prompt: "
        read value
        
        if [[ -z "$value" ]]; then
            echo "Error: This field cannot be empty. Please try again."
            continue
        fi
        
        if [[ -n "$validation_regex" ]] && ! [[ "$value" =~ $validation_regex ]]; then
            echo "Error: $error_msg"
            continue
        fi
        
        eval "$var_name='$value'"
        break
    done
}

# Function to confirm value
confirm_value() {
    local prompt="$1"
    local value="$2"
    local response
    
    echo -n "$prompt [$value] (y/n): "
    read response
    
    if [[ "$response" =~ ^[Yy]$ ]]; then
        return 0
    else
        return 1
    fi
}

echo "Let's gather your configuration details:"
echo

# Google Sheet ID
echo "1. Google Sheet ID"
echo "   Go to your Google Sheet and copy the ID from the URL:"
echo "   https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit"
echo -n "   Would you like to open Google Sheets now? (y/n): "
read OPEN_SHEETS
if [[ "$OPEN_SHEETS" =~ ^[Yy]$ ]]; then
    open "https://docs.google.com/spreadsheets/"
    echo "   Opening Google Sheets in your browser..."
fi
prompt_for_value "Enter your Google Sheet ID" SHEET_ID "^[a-zA-Z0-9_-]{20,}$" "Sheet ID should be a long alphanumeric string"

# Google Apps Script ID
echo
echo "2. Google Apps Script ID"
echo "   Go to script.google.com, open your project, and copy the ID from the URL:"
echo "   https://script.google.com/d/[SCRIPT_ID]/edit"
echo -n "   Would you like to open Google Apps Script now? (y/n): "
read OPEN_SCRIPT
if [[ "$OPEN_SCRIPT" =~ ^[Yy]$ ]]; then
    open "https://script.google.com/"
    echo "   Opening Google Apps Script in your browser..."
fi
prompt_for_value "Enter your Google Apps Script ID" SCRIPT_ID "^[a-zA-Z0-9_-]{20,}$" "Script ID should be a long alphanumeric string"

# Author name
echo
echo "3. Author Information"
prompt_for_value "Enter your full name" AUTHOR_NAME

# Author email
prompt_for_value "Enter your email address" AUTHOR_EMAIL "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$" "Please enter a valid email address"

# GitHub username
echo
echo "4. GitHub Information"
prompt_for_value "Enter your GitHub username" GITHUB_USERNAME "^[a-zA-Z0-9]([a-zA-Z0-9-])*[a-zA-Z0-9]$" "GitHub username can only contain alphanumeric characters and hyphens"

# Timezone
echo
echo "5. Timezone"
echo "   Common timezones: America/New_York, America/Los_Angeles, Europe/London, Asia/Tokyo"
echo "   For full list see: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones"
echo -n "   Would you like to open the timezone reference? (y/n): "
read OPEN_TZ
if [[ "$OPEN_TZ" =~ ^[Yy]$ ]]; then
    open "https://en.wikipedia.org/wiki/List_of_tz_database_time_zones"
    echo "   Opening timezone reference in your browser..."
fi
echo -n "Enter your timezone (default: Europe/London): "
read TIMEZONE
if [[ -z "$TIMEZONE" ]]; then
    TIMEZONE="Europe/London"
fi

# Optional: Calendar ID
echo
echo "6. Google Calendar Integration (Optional)"
echo "   If you want to sync bookings to Google Calendar, enter your calendar ID."
echo "   You can use 'primary' for your primary calendar, or get the ID from calendar settings."
echo -n "Enter Calendar ID (press Enter to skip): "
read CALENDAR_ID

# Optional: Backup folder ID
echo
echo "7. Google Drive Backup Folder (Optional)"
echo "   If you want nightly CSV backups in a specific folder, enter the folder ID."
echo "   Get the folder ID from the Google Drive URL: drive.google.com/drive/folders/[FOLDER_ID]"
echo -n "   Would you like to open Google Drive now? (y/n): "
read OPEN_DRIVE
if [[ "$OPEN_DRIVE" =~ ^[Yy]$ ]]; then
    open "https://drive.google.com/"
    echo "   Opening Google Drive in your browser..."
fi
echo -n "Enter Drive Folder ID (press Enter to skip): "
read BACKUP_FOLDER_ID

echo
echo "========================================"
echo "Configuration Summary:"
echo "========================================"
echo "Google Sheet ID: $SHEET_ID"
echo "Google Apps Script ID: $SCRIPT_ID"
echo "Author: $AUTHOR_NAME <$AUTHOR_EMAIL>"
echo "GitHub Username: $GITHUB_USERNAME"
echo "Timezone: $TIMEZONE"
echo "Calendar ID: ${CALENDAR_ID:-'(not set)'}"
echo "Backup Folder ID: ${BACKUP_FOLDER_ID:-'(not set)'}"
echo

echo -n "Do you want to proceed with these settings? (y/n): "
read CONFIRM

if [[ ! "$CONFIRM" =~ ^[Yy]$ ]]; then
    echo "Configuration cancelled."
    exit 1
fi

echo
echo "Applying configuration..."

# Backup original files
echo "Creating backup of original files..."
cp Code.js Code.js.backup
cp package.json package.json.backup
cp appscript.json appscript.json.backup
cp CHANGELOG.md CHANGELOG.md.backup

# Replace placeholders in Code.js
echo "Configuring Code.js..."
sed -i '' "s/<<GOOGLE_SHEET_ID>>/$SHEET_ID/g" Code.js

if [[ -n "$CALENDAR_ID" ]]; then
    sed -i '' "s/<<CALENDAR_ID>>/$CALENDAR_ID/g" Code.js
else
    sed -i '' "s/<<CALENDAR_ID>>//g" Code.js
fi

if [[ -n "$BACKUP_FOLDER_ID" ]]; then
    sed -i '' "s/<<BACKUP_FOLDER_ID>>/$BACKUP_FOLDER_ID/g" Code.js
else
    sed -i '' "s/<<BACKUP_FOLDER_ID>>//g" Code.js
fi

# Replace placeholders in package.json
echo "Configuring package.json..."
sed -i '' "s/<<AUTHOR_NAME>>/$AUTHOR_NAME/g" package.json
sed -i '' "s/<<AUTHOR_EMAIL>>/$AUTHOR_EMAIL/g" package.json
sed -i '' "s/<<GITHUB_USERNAME>>/$GITHUB_USERNAME/g" package.json
sed -i '' "s/<<GOOGLE_APPS_SCRIPT_ID>>/$SCRIPT_ID/g" package.json

# Replace timezone in appscript.json
echo "Configuring appscript.json..."
sed -i '' "s/<<TIMEZONE>>/$TIMEZONE/g" appscript.json

# Update CHANGELOG.md
echo "Configuring CHANGELOG.md..."
sed -i '' "s/<<GITHUB_USERNAME>>/$GITHUB_USERNAME/g" CHANGELOG.md

# Update any GitHub issue templates if they exist
if [[ -d ".github/ISSUE_TEMPLATE" ]]; then
    echo "Updating GitHub issue templates..."
    find .github/ISSUE_TEMPLATE -name "*.yml" -exec sed -i '' "s/<<GITHUB_USERNAME>>/$GITHUB_USERNAME/g" {} \;
fi

# Update GitHub workflows if they exist
if [[ -d ".github/workflows" ]]; then
    echo "Updating GitHub workflows..."
    find .github/workflows -name "*.yml" -exec sed -i '' "s/<<GITHUB_USERNAME>>/$GITHUB_USERNAME/g" {} \;
fi

echo
echo "========================================"
echo "Configuration Complete!"
echo "========================================"
echo
echo "Your booking system has been configured with your settings."
echo
echo "Next steps:"
echo "1. Go to script.google.com and create a new Apps Script project"
echo "2. Copy the contents of Code.js, Index.html, styles.css, and the views/ folder"
echo "3. Run the doGet function once to authorize permissions"
echo "4. Deploy as a web app"
echo "5. Test your booking system!"
echo
echo "If you enabled Calendar integration, remember to:"
echo "- Uncomment the calendar scope in appscript.json"
echo "- Re-deploy your web app"
echo
echo "Backup files have been created with .backup extension."
echo "If you need to start over, you can restore from these backups."
echo
echo "Happy booking! 🎉"