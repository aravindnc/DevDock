# 🚀 DevDock

A lightweight desktop app for developers to **start, stop, and monitor multiple local Node.js services** from a single window—with streaming logs, live metrics, and keyboard-driven controls.

Perfect for managing microservices, APIs, background workers, and development servers all at once.

---

## ✨ Features

- **📋 Service Management** – Add, remove, and organize your Node.js services
- **▶️ Process Control** – Start, stop, and restart services with one click (or a keyboard shortcut)
- **📊 Real-time Monitoring** – See CPU usage and memory consumption per service
- **📜 Live Logs** – Stream stdout and stderr with color-coded output (red for errors, normal for info)
- **⌨️ Keyboard Shortcuts** – Fast navigation without reaching for the mouse
- **⚙️ Flexible Settings** – Customize log display, timestamps, font size, and confirmations
- **🎨 Color Coding** – Assign colors to services for quick visual identification
- **🔄 Auto-start** – Optionally launch services automatically when DevDock opens

---

## 🛠️ Getting Started

### Prerequisites
- **Node.js** installed on your system (any recent version)
- **Windows, macOS, or Linux**

### Installation

1. **Download** the latest release from the [releases page](https://github.com/aravindnc/devdock/releases)
2. **Extract** and run the executable:
   - **Windows**: Double-click `DevDock.exe`
   - **macOS**: Double-click `DevDock.dmg`, drag to Applications
   - **Linux**: Run `./DevDock` or make it executable first

### First Launch

When you first open DevDock, you'll see an empty service list. Let's add your first service!

---

## 📖 How to Use

### Adding a Service

1. **Click** the **"+ Add Service"** button in the toolbar, or press **Ctrl+N**
2. **Fill in the details:**
   - **Name** – A friendly name (e.g., "API Server", "Database Worker")
   - **Path** – The folder where your service lives (e.g., `/home/user/projects/my-api`)
   - **Command** – The executable to run (e.g., `node`, `npm`, `yarn`)
   - **Arguments** – Any flags or scripts (e.g., `start`, `dev`, `server.js`)
   - **Color** – Pick a color for visual identification
3. **Click** "Add" to save

**Example configurations:**
- **Node script**: Command: `node`, Arguments: `server.js`
- **npm script**: Command: `npm`, Arguments: `start`
- **Yarn**: Command: `yarn`, Arguments: `dev`

### Starting & Stopping Services

- **Start a service** – Click the green ▶️ button next to a service
- **Stop a service** – Click the red ⏹️ button
- **Restart** – Click the restart icon (↻)
- **Start all** – Click "Start All" in the Services menu (or **Ctrl+Shift+S**)
- **Stop all** – Click "Stop All" in the Services menu (or **Ctrl+Shift+Q**)

### Viewing Logs

DevDock shows real-time output from your services. Three viewing modes are available:

- **Merged Stream** (Ctrl+1) – All services' logs in one scrollable view
- **Tabbed View** (Ctrl+2) – Switch between services using tabs
- **Split Panels** (Ctrl+3) – View multiple services side-by-side

Change log view from the **View** menu or use the keyboard shortcuts.

### Understanding the Status Badge

Each service displays its current state:
- 🟢 **Running** – Service is active
- 🔴 **Stopped** – Service is not running
- 🟡 **Starting** – Service is launching
- 🔵 **Crashed** – Service exited unexpectedly

### Monitoring Metrics

When running, each service shows:
- **CPU %** – Current CPU usage
- **Memory MB** – RAM consumption

Use this to identify resource-hungry services.

### Settings & Preferences

Open **Preferences** (Ctrl+,) to customize:

| Setting | Options | Effect |
|---------|---------|--------|
| **Max Logs Per Service** | Number | How many log lines to keep (older lines are discarded) |
| **Log Font Size** | XS / Small / Base | Adjust text size in the log panel |
| **Timestamp Format** | 24h / 12h / Relative | How times are displayed (e.g., "14:30" vs "2:30 PM") |
| **Confirm Before Stop** | On / Off | Show confirmation when stopping a service |
| **Confirm Before Remove** | On / Off | Show confirmation when deleting a service |
| **Auto-start on Launch** | On / Off | Automatically start all services when opening DevDock |
| **Show Stderr Badge** | On / Off | Highlight services with error output |

---

## ⌨️ Keyboard Shortcuts

Master these shortcuts for lightning-fast control:

| Shortcut | Action |
|----------|--------|
| **Ctrl+N** | Add a new service |
| **Ctrl+,** | Open Preferences |
| **Ctrl+Shift+S** | Start all services |
| **Ctrl+Shift+Q** | Stop all services |
| **Ctrl+Shift+K** | Clear all logs |
| **Ctrl+1** | Switch to Merged log view |
| **Ctrl+2** | Switch to Tabbed log view |
| **Ctrl+3** | Switch to Split Panels view |
| **?** | Show this shortcuts guide (in-app) |

---

## 💡 Tips & Best Practices

### Organize Your Services
- Use **descriptive names** (e.g., "API - Port 3000" instead of "service1")
- Assign **consistent colors** to related services (e.g., all APIs in blue)
- **Pin frequently-used services** to the top using the reorder buttons

### Debug with Logs
- Use **Merged Stream** to spot interactions between services
- Use **Tabbed View** when services produce verbose output
- **Clear logs** (Ctrl+Shift+K) to reduce clutter when debugging a specific startup sequence

### Auto-start Configuration
If you have a standard set of services that always run together:
1. Add all services
2. Enable "Auto-start on Launch" in Preferences
3. Next time you open DevDock, they'll start automatically

### Color Scheme Tips
- 🔵 Backend/API services
- 🟢 Frontend/UI services
- 🟡 Background workers/Jobs
- 🔴 Database/Cache services
- 🟣 Development tools (hot reloaders, etc.)

---

## 🐛 Troubleshooting

### "Service won't start"
- **Check the path** – Make sure it points to the correct directory
- **Verify the command** – Ensure `node`, `npm`, etc. are in your system PATH
- **Check logs** – Look at the error output in the log panel for more details
- **Manually test** – Open a terminal, navigate to the path, and run the command manually

### "Missing logs or metrics not showing"
- Increase **Max Logs Per Service** in Preferences
- Check that stderr/stdout is actually being written by your service
- Some services may require environment variables to log output

### "Process stuck or won't stop"
- Try **Restart** first (sometimes gentler than stop + start)
- Close DevDock and manually kill the process:
  - **Windows**: `taskkill /PID <pid> /F`
  - **macOS/Linux**: `kill -9 <pid>`

### "DevDock crashes or freezes"
- Try **reducing the Max Logs Per Service** limit (too many logs can impact performance)
- Restart DevDock
- Check your system resources (CPU, RAM)

---

## 📂 Data Storage

DevDock stores your service configurations in a `services.json` file. The location depends on your settings:

- **App directory** (default) – Next to the executable
- **System app-data** – Platform-specific location (change in Preferences)

Your settings are saved in the same location. **Back these up** if you have a complex service setup!

---

## ❓ FAQ

**Q: Can I run non-Node.js services?**  
A: Yes! Any command-line executable works (Python, Ruby, Go, etc.). Just set the Command to the interpreter.

**Q: Does DevDock use much CPU?**  
A: No—it's lightweight and only reads process metrics when services are running.

**Q: Can I edit a service's configuration after adding it?**  
A: Currently, you remove and re-add it. Future versions may support inline editing.

**Q: Are service logs saved to a file?**  
A: Not by default—logs are only kept in memory (configurable limit). Services' own output files aren't affected.

---

## 🤝 Support

Found a bug or have a feature request?
- 📧 [Open an issue on GitHub](https://github.com/aravindnc/devdock/issues)
- 💬 Check existing issues before reporting

---

## 📄 License

MIT License – See LICENSE file for details.

---

**Happy developing! 🎉**
