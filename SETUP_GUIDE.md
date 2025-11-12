# 🚀 BroCode Setup Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Python 3.8 or higher installed
- ✅ pip (Python package manager)
- ✅ Internet connection for package downloads

---

## Step-by-Step Installation

### 1. Verify Python Installation

Open PowerShell or Command Prompt and run:

```powershell
python --version
```

You should see something like `Python 3.x.x`. If not, install Python from [python.org](https://www.python.org/downloads/).

---

### 2. Navigate to Project Directory

```powershell
cd E:\Projects\BroCode_Authentication
```

---

### 3. Install Dependencies

**Option A: Using pip directly**

```powershell
pip install Flask flask-cors numpy pandas scikit-learn
```

**Option B: Using requirements.txt**

```powershell
pip install -r requirements.txt
```

**If you encounter permission errors**, try:

```powershell
pip install --user -r requirements.txt
```

---

### 4. Verify Installation

Check if packages are installed:

```powershell
python -c "import flask; import sklearn; import pandas; import numpy; print('All packages installed successfully!')"
```

---

### 5. Start the Server

**Method 1: Direct Python**

```powershell
python app.py
```

**Method 2: Using Batch Script (Windows)**

```powershell
.\start.bat
```

You should see output like:

```
 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://127.0.0.1:5000
```

---

### 6. Access the Application

Open your web browser and navigate to:

```
http://localhost:5000
```

or

```
http://127.0.0.1:5000
```

---

## 🐛 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'flask'"

**Solution**: Install Flask manually

```powershell
pip install Flask
```

---

### Issue: "Cannot import 'setuptools.build_meta'"

**Solution**: Upgrade pip and setuptools

```powershell
python -m pip install --upgrade pip setuptools wheel
```

Then retry installing dependencies.

---

### Issue: Port 5000 already in use

**Solution**: Change the port in `app.py`

Edit the last line:

```python
app.run(debug=True, host='0.0.0.0', port=5001)  # Changed to 5001
```

Then access at `http://localhost:5001`

---

### Issue: "Permission denied" errors

**Solution**: Use user installation

```powershell
pip install --user Flask flask-cors numpy pandas scikit-learn
```

---

### Issue: Slow package installation

**Solution**: Use a faster mirror (optional)

```powershell
pip install -r requirements.txt -i https://pypi.org/simple
```

---

## 🎯 Quick Test

Once the server is running:

1. **Type in the text area** → You should see the character count increase
2. **Wait 5 seconds** → Console log should show "[TRANSMIT] Sending feature vector..."
3. **Check the gauge** → It should update with a score (typically 0.3-0.6 for normal typing)
4. **Watch the PCA plot** → A cyan dot should appear and move

---

## 📦 Manual Package Installation (If requirements.txt fails)

Install packages one by one:

```powershell
pip install Flask
pip install flask-cors
pip install numpy
pip install pandas
pip install scikit-learn
```

---

## 🔥 Alternative: Virtual Environment (Recommended)

For a clean installation:

```powershell
# Create virtual environment
python -m venv venv

# Activate it
.\venv\Scripts\Activate.ps1

# Install packages
pip install -r requirements.txt

# Run the app
python app.py
```

---

## ✅ Success Indicators

You'll know everything is working when:

1. ✅ Flask server starts without errors
2. ✅ Browser loads the cyber-aesthetic UI
3. ✅ Console log shows "System initialized"
4. ✅ Typing in the input field updates statistics
5. ✅ Gauge updates every 5 seconds
6. ✅ PCA plot shows the magenta cluster

---

## 🆘 Still Having Issues?

### Check Python Path

```powershell
where python
```

### Check Installed Packages

```powershell
pip list
```

### Run with Verbose Output

```powershell
python app.py --verbose
```

---

## 🎓 For Hackathon Judges/Reviewers

If you just want to see the code without running it:

1. **Backend Logic**: Open `app.py` (ML models, API endpoints)
2. **Frontend UI**: Open `templates/index.html` (structure)
3. **Styling**: Open `static/styles.css` (cyber aesthetic)
4. **Sensor Layer**: Open `static/script.js` (data collection)

All files are heavily commented and production-ready.

---

## 📞 Support

If you encounter issues not covered here, check:

- Python version compatibility (3.8+)
- Firewall settings (port 5000)
- Antivirus software (may block Flask)

---

**Ready to authenticate with style! 🚀**

*BROCODE // CONTINUOUS BEHAVIORAL AUTHENTICATION*
