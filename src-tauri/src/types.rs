use serde::{Deserialize, Serialize};

/// Persistent configuration for a service (saved to disk).
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Service {
    pub id: String,
    pub name: String,
    /// Absolute path to the working directory
    pub path: String,
    /// Executable to run (e.g. "node", "npm")
    pub command: String,
    /// Arguments passed to the executable
    pub args: Vec<String>,
    /// Hex color string for visual identification
    pub color: String,
    /// Whether the service is enabled (true by default)
    #[serde(default = "default_enabled")]
    pub enabled: Option<bool>,
}

fn default_enabled() -> Option<bool> {
    Some(true)
}

/// Runtime status of a service process.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ProcessStatus {
    Running,
    Stopped,
    Starting,
    Crashed,
}

/// Persisted application settings.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub max_logs_per_service: u32,
    pub log_font_size: String,
    pub timestamp_format: String,
    pub confirm_before_stop: bool,
    pub confirm_before_remove: bool,
    pub auto_start_on_launch: bool,
    pub show_stderr_badge: bool,
    /// Where to store services.json: "app" (next to exe) or "system" (OS app-data dir)
    pub config_save_dir: String,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            max_logs_per_service: 2000,
            log_font_size: "xs".to_string(),
            timestamp_format: "24h".to_string(),
            confirm_before_stop: false,
            confirm_before_remove: true,
            auto_start_on_launch: false,
            show_stderr_badge: true,
            config_save_dir: "app".to_string(),
        }
    }
}

/// Event payload emitted when a service produces a log line.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LogLineEvent {
    pub service_id: String,
    pub line: String,
    /// Unix timestamp in milliseconds
    pub timestamp: u64,
    /// "stdout" or "stderr"
    pub stream: String,
}

/// Event payload emitted when a service's status changes.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StatusChangedEvent {
    pub service_id: String,
    pub status: ProcessStatus,
    pub pid: Option<u32>,
}

/// Event payload emitted periodically with CPU/memory usage for a running service.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ServiceMetricsEvent {
    pub service_id: String,
    pub cpu_percent: f32,
    pub memory_mb: f64,
}
