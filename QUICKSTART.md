# LinkedIn Growth Dashboard - Quick Start

## 🚀 Start Development Servers

### Option 1: Manual Start

#### Terminal 1 - Backend
```bash
cd Backend
npm run dev
```
Backend runs on: http://localhost:5000

#### Terminal 2 - Frontend  
```bash
cd Frontend
npm run dev
```
Frontend runs on: http://localhost:3000

### Option 2: Using Start Script (Windows)

```bash
# From project root
start-dev.bat
```

## 📦 First Time Setup

### 1. Install MongoDB

**Windows:**
- Download: https://www.mongodb.com/try/download/community
- Install with default settings
- MongoDB runs automatically on: `mongodb://localhost:27017`

**Alternative: MongoDB Atlas (Cloud)**
- Visit: https://www.mongodb.com/cloud/atlas
- Create free account
- Get connection string
- Update `Backend/.env` with your Atlas URI

### 2. Install Dependencies

Already done! ✅

### 3. Start Servers

Use Option 1 or Option 2 above.

### 4. Access Dashboard

Open browser: `http://localhost:3000`

## 🎯 Quick Test

1. **Growth Hub** (`/`)
   - View sample profiles
   - Test filters (Date, Category, Company)
   - Click "Launch All Profiles" to open LinkedIn
   - Upload sample CSV from `Frontend/public/sample-data/sample_batch.csv`

2. **Targets & Companies** (`/targets`)
   - View company cards
   - Search and filter companies
   - Add new company

3. **Claude Integration** (`/claude`)
   - Copy prompt templates
   - View memory files
   - Download progress.md

4. **Settings** (`/settings`)
   - Update connection goal
   - Change daily batch size
   - Toggle dark mode

## 🐛 Troubleshooting

### Port Already in Use

**Frontend (3000):**
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Backend (5000):**
```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### MongoDB Connection Error

```bash
# Check if MongoDB is running (Windows)
services.msc
# Look for "MongoDB Server" service

# Or start MongoDB manually
mongod --dbpath "C:\data\db"
```

### Dependencies Issue

```bash
# Clean install
cd Frontend
rm -rf node_modules package-lock.json
npm install

cd ../Backend
rm -rf node_modules package-lock.json
npm install
```

## 📊 Sample Data

The dashboard loads with sample data on first load:
- 6 sample profiles (2 dates)
- Progress: 80/500 connections

To add more data:
1. Use Excel upload feature
2. Or import from `Frontend/public/sample-data/sample_batch.csv`

## 🎨 Features to Test

### Growth Hub
- ✅ Date filter dropdown
- ✅ Category filters (All, Founder, Co-founder, HR, Leader, Engineer, Connected)
- ✅ Company search filter
- ✅ Status dropdown (Pending, Sent, Connected, Skipped, Not Found)
- ✅ "Open All Profiles" button
- ✅ "Export Progress" button (downloads progress.md)
- ✅ Excel/CSV upload with preview

### Targets & Companies
- ✅ Company search
- ✅ Industry filter
- ✅ Company cards with founder info
- ✅ "Add Company" button
- ✅ Import companies via Excel/CSV

### Claude Integration
- ✅ Copy prompt templates
- ✅ View memory files list
- ✅ Download all memory (ZIP - placeholder)
- ✅ Workflow guide

### Settings
- ✅ Update current connections
- ✅ Set connection goal
- ✅ Daily batch size slider
- ✅ Dark mode toggle
- ✅ Export/Import data buttons

## 📝 Next Steps

1. **Daily Workflow**
   - Open dashboard every morning
   - Select today's date
   - Click "Launch All Profiles"
   - Connect on LinkedIn
   - Update status in dashboard

2. **Weekly Claude Session**
   - Go to Claude Integration page
   - Copy "Daily People Generation" prompt
   - Upload to Claude with context files
   - Download CSV
   - Import in Growth Hub

3. **Track Progress**
   - Watch progress bar grow
   - Export progress.md weekly
   - Update Claude to avoid duplicates

---

**Need Help?** Check the main README.md for detailed documentation.
