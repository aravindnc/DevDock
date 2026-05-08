use std::collections::HashMap;
use std::process::Stdio;
use std::time::{SystemTime, UNIX_EPOCH};

use sysinfo::{Pid, ProcessesToUpdate, System};
use tauri::{AppHandle, Emitter};
use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::process::{Child, Command};
use tokio::sync::Mutex;

use crate::types::{LogLineEvent, ProcessStatus, Service, ServiceMetricsEvent, StatusChangedEvent};

pub struct ManagedProcess {
    pub child: Child,
}

pub struct ProcessManager {
    pub processes: HashMap<String, ManagedProcess>,
}

impl ProcessManager {
    pub fn new() -> Self {
        Self {
            processes: HashMap::new(),
        }
    }

    pub async fn start(
        &mut self,
        service: &Service,
        app: AppHandle,
        manager: std::sync::Arc<Mutex<ProcessManager>>,
    ) -> Result<u32, String> {
        if let Some(proc) = self.processes.get_mut(&service.id) {
            // Check if the process is still alive
            if proc.child.try_wait().map(|s| s.is_none()).unwrap_or(false) {
                return Err(format!("Service '{}' is already running", service.name));
            }
            // Process has exited; clean up
            self.processes.remove(&service.id);
        }

        // Emit "starting" status
        let _ = app.emit(
            "service-status-changed",
            StatusChangedEvent {
                service_id: service.id.clone(),
                status: ProcessStatus::Starting,
                pid: None,
            },
        );

        // Build the command, handling Windows npm/npx quirks
        let (program, args) = resolve_command(&service.command, &service.args);

        let mut cmd = Command::new(&program);
        cmd.args(&args)
            .current_dir(&service.path)
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .kill_on_drop(false);

        #[cfg(target_os = "windows")]
        cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW

        let mut child = cmd
            .spawn()
            .map_err(|e| format!("Failed to spawn '{}': {e}", service.command))?;

        let pid = child.id().ok_or("Could not get process PID")?;

        let stdout = child.stdout.take().expect("stdout was not piped");
        let stderr = child.stderr.take().expect("stderr was not piped");

        // Spawn stdout reader task
        {
            let app_clone = app.clone();
            let service_id = service.id.clone();
            tokio::spawn(async move {
                let mut lines = BufReader::new(stdout).lines();
                while let Ok(Some(line)) = lines.next_line().await {
                    let ts = current_millis();
                    let _ = app_clone.emit(
                        "log-line",
                        LogLineEvent {
                            service_id: service_id.clone(),
                            line,
                            timestamp: ts,
                            stream: "stdout".to_string(),
                        },
                    );
                }
            });
        }

        // Spawn stderr reader task
        {
            let app_clone = app.clone();
            let service_id = service.id.clone();
            tokio::spawn(async move {
                let mut lines = BufReader::new(stderr).lines();
                while let Ok(Some(line)) = lines.next_line().await {
                    let ts = current_millis();
                    let _ = app_clone.emit(
                        "log-line",
                        LogLineEvent {
                            service_id: service_id.clone(),
                            line,
                            timestamp: ts,
                            stream: "stderr".to_string(),
                        },
                    );
                }
            });
        }

        // Spawn exit watcher task
        {
            let app_clone = app.clone();
            let service_id = service.id.clone();
            let manager_clone = manager.clone();
            tokio::spawn(async move {
                // Poll for exit by waiting via the child stored in the manager
                loop {
                    tokio::time::sleep(tokio::time::Duration::from_millis(500)).await;
                    let mut mgr = manager_clone.lock().await;
                    if let Some(proc) = mgr.processes.get_mut(&service_id) {
                        match proc.child.try_wait() {
                            Ok(Some(exit_status)) => {
                                let status = if exit_status.success() {
                                    ProcessStatus::Stopped
                                } else {
                                    ProcessStatus::Crashed
                                };
                                mgr.processes.remove(&service_id);
                                drop(mgr);
                                let _ = app_clone.emit(
                                    "service-status-changed",
                                    StatusChangedEvent {
                                        service_id,
                                        status,
                                        pid: None,
                                    },
                                );
                                break;
                            }
                            Ok(None) => {
                                // Still running
                            }
                            Err(_) => {
                                mgr.processes.remove(&service_id);
                                drop(mgr);
                                let _ = app_clone.emit(
                                    "service-status-changed",
                                    StatusChangedEvent {
                                        service_id,
                                        status: ProcessStatus::Crashed,
                                        pid: None,
                                    },
                                );
                                break;
                            }
                        }
                    } else {
                        // Already removed (stopped by command)
                        break;
                    }
                }
            });
        }

        self.processes.insert(service.id.clone(), ManagedProcess { child });

        // Spawn metrics polling task (CPU + memory every 2 s)
        {
            let app_clone = app.clone();
            let service_id = service.id.clone();
            let manager_clone = manager.clone();
            tokio::spawn(async move {
                // Two-pass approach: sysinfo needs two refreshes to report CPU%
                let mut sys = System::new();
                loop {
                    tokio::time::sleep(tokio::time::Duration::from_secs(2)).await;

                    // Stop if the process is no longer tracked
                    {
                        let mgr = manager_clone.lock().await;
                        if !mgr.processes.contains_key(&service_id) {
                            break;
                        }
                    }

                    sys.refresh_processes(ProcessesToUpdate::Some(&[Pid::from_u32(pid)]), true);
                    if let Some(proc) = sys.process(Pid::from_u32(pid)) {
                        let _ = app_clone.emit(
                            "service-metrics",
                            ServiceMetricsEvent {
                                service_id: service_id.clone(),
                                cpu_percent: proc.cpu_usage(),
                                memory_mb: proc.memory() as f64 / 1_048_576.0,
                            },
                        );
                    }
                }
            });
        }

        // Emit "running" status
        let _ = app.emit(
            "service-status-changed",
            StatusChangedEvent {
                service_id: service.id.clone(),
                status: ProcessStatus::Running,
                pid: Some(pid),
            },
        );

        Ok(pid)
    }

    pub async fn stop(&mut self, service_id: &str) -> Result<(), String> {
        match self.processes.get_mut(service_id) {
            Some(proc) => {
                proc.child
                    .kill()
                    .await
                    .map_err(|e| format!("Failed to kill process: {e}"))?;
                let _ = proc.child.wait().await;
                self.processes.remove(service_id);
                Ok(())
            }
            None => Err(format!("Service '{service_id}' is not running")),
        }
    }

    pub fn is_running(&self, service_id: &str) -> bool {
        self.processes.contains_key(service_id)
    }
}

/// On Windows, shell commands like `npm` need to be invoked via `cmd /c`.
fn resolve_command(command: &str, args: &[String]) -> (String, Vec<String>) {
    #[cfg(target_os = "windows")]
    {
        let shell_commands = ["npm", "npx", "yarn", "pnpm", "bun", "nodemon"];
        if shell_commands.contains(&command) {
            let mut full_args = vec!["/C".to_string(), command.to_string()];
            full_args.extend_from_slice(args);
            return ("cmd".to_string(), full_args);
        }
    }
    (command.to_string(), args.to_vec())
}

fn current_millis() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}
