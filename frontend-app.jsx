import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:3000";

const STATUS_COLORS = {
  TODO: "#4a90d9",
  IN_PROGRESS: "#f5a623",
  DONE: "#7ed321",
  CANCELLED: "#9b9b9b",
};

const PRIORITY_COLORS = {
  LOW: "#9b9b9b",
  MEDIUM: "#4a90d9",
  HIGH: "#f5a623",
  URGENT: "#d0021b",
};

const STATUS_LABELS = {
  TODO: "to do",
  IN_PROGRESS: "in progress",
  DONE: "done",
  CANCELLED: "cancelled",
};

const PRIORITY_LABELS = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  URGENT: "urgent",
};

function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const u = localStorage.getItem("user");
    return u ? JSON.parse(u) : null;
  });

  const login = (t, u) => {
    localStorage.setItem("token", t);
    localStorage.setItem("user", JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return { token, user, login, logout };
}

async function apiFetch(path, options = {}, token = null) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "erro desconhecido" }));
    throw new Error(err.message || "requisicao falhou");
  }
  return res.status === 204 ? null : res.json();
}

function Spinner() {
  return (
    <div style={{
      display: "inline-block",
      width: 14,
      height: 14,
      border: "2px solid rgba(255,255,255,0.2)",
      borderTopColor: "#c8ff00",
      borderRadius: "50%",
      animation: "spin 0.6s linear infinite",
    }} />
  );
}

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await apiFetch("/auth/register", {
          method: "POST",
          body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
        });
        setMode("login");
        setForm((f) => ({ ...f, name: "" }));
        return;
      }
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      onLogin(data.access_token, data.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0a",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        * { box-sizing: border-box; }
        input { background: #111 !important; }
      `}</style>

      <div style={{
        width: 420,
        animation: "fadeIn 0.3s ease",
      }}>
        <div style={{ marginBottom: 40 }}>
          <div style={{
            fontSize: 11,
            letterSpacing: 4,
            color: "#c8ff00",
            textTransform: "uppercase",
            marginBottom: 8,
          }}>
            task-manager / v1
          </div>
          <h1 style={{
            margin: 0,
            fontSize: 28,
            fontWeight: 700,
            color: "#f0f0f0",
            letterSpacing: -1,
          }}>
            {mode === "login" ? "entrar" : "criar conta"}
          </h1>
        </div>

        <div style={{ display: "flex", gap: 0, marginBottom: 32, borderBottom: "1px solid #222" }}>
          {["login", "register"].map((m) => (
            <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
              background: "none",
              border: "none",
              padding: "8px 16px 12px",
              fontSize: 12,
              letterSpacing: 2,
              cursor: "pointer",
              color: mode === m ? "#c8ff00" : "#555",
              borderBottom: mode === m ? "2px solid #c8ff00" : "2px solid transparent",
              marginBottom: -1,
              textTransform: "uppercase",
            }}>
              {m}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {mode === "register" && (
            <Field label="nome" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
          )}
          <Field label="email" type="email" value={form.email} onChange={(v) => setForm((f) => ({ ...f, email: v }))} />
          <Field label="senha" type="password" value={form.password} onChange={(v) => setForm((f) => ({ ...f, password: v }))}
            onEnter={handle} />
        </div>

        {error && (
          <div style={{
            marginTop: 16,
            padding: "10px 14px",
            background: "rgba(208,2,27,0.12)",
            border: "1px solid rgba(208,2,27,0.3)",
            color: "#ff4d4d",
            fontSize: 12,
            borderRadius: 2,
          }}>
            {error}
          </div>
        )}

        <button onClick={handle} disabled={loading} style={{
          marginTop: 24,
          width: "100%",
          padding: "14px",
          background: "#c8ff00",
          border: "none",
          color: "#0a0a0a",
          fontSize: 12,
          letterSpacing: 3,
          fontWeight: 700,
          textTransform: "uppercase",
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1,
          fontFamily: "inherit",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}>
          {loading && <Spinner />}
          {mode === "login" ? "entrar" : "registrar"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, onEnter }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 10, letterSpacing: 3, color: "#555", textTransform: "uppercase", marginBottom: 8 }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onEnter?.()}
        style={{
          width: "100%",
          padding: "12px 14px",
          background: "#111",
          border: "1px solid #222",
          borderRadius: 2,
          color: "#f0f0f0",
          fontSize: 14,
          fontFamily: "inherit",
          outline: "none",
          transition: "border-color 0.15s",
        }}
        onFocus={(e) => e.target.style.borderColor = "#c8ff00"}
        onBlur={(e) => e.target.style.borderColor = "#222"}
      />
    </div>
  );
}

function Dashboard({ user, token, onLogout }) {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [view, setView] = useState("projects");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [error, setError] = useState("");

  const loadProjects = useCallback(async () => {
    setLoadingProjects(true);
    try {
      const data = await apiFetch("/projects", {}, token);
      setProjects(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingProjects(false);
    }
  }, [token]);

  const loadTasks = useCallback(async (projectId) => {
    setLoadingTasks(true);
    try {
      const data = await apiFetch(`/tasks?projectId=${projectId}`, {}, token);
      setTasks(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingTasks(false);
    }
  }, [token]);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const openProject = (p) => {
    setSelectedProject(p);
    setView("tasks");
    loadTasks(p.id);
  };

  const deleteProject = async (id) => {
    if (!confirm("deletar projeto e todas as tarefas?")) return;
    try {
      await apiFetch(`/projects/${id}`, { method: "DELETE" }, token);
      setProjects((ps) => ps.filter((p) => p.id !== id));
      if (selectedProject?.id === id) { setSelectedProject(null); setView("projects"); }
    } catch (e) { setError(e.message); }
  };

  const deleteTask = async (id) => {
    try {
      await apiFetch(`/tasks/${id}`, { method: "DELETE" }, token);
      setTasks((ts) => ts.filter((t) => t.id !== id));
    } catch (e) { setError(e.message); }
  };

  const updateTaskStatus = async (id, status) => {
    try {
      const updated = await apiFetch(`/tasks/${id}`, { method: "PUT", body: JSON.stringify({ status }) }, token);
      setTasks((ts) => ts.map((t) => t.id === id ? { ...t, status: updated.status } : t));
    } catch (e) { setError(e.message); }
  };

  const sidebar = { width: 240, background: "#0d0d0d", borderRight: "1px solid #1a1a1a", padding: "24px 0", display: "flex", flexDirection: "column" };
  const mainArea = { flex: 1, overflow: "auto", padding: 32, background: "#0a0a0a" };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'JetBrains Mono','Courier New',monospace", color: "#f0f0f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0a0a; } ::-webkit-scrollbar-thumb { background: #222; }
        * { box-sizing: border-box; }
        input, select, textarea { background: #111 !important; color: #f0f0f0 !important; font-family: inherit !important; }
      `}</style>

      {/* sidebar */}
      <div style={sidebar}>
        <div style={{ padding: "0 20px 20px", borderBottom: "1px solid #1a1a1a" }}>
          <div style={{ fontSize: 9, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase", marginBottom: 4 }}>task-manager</div>
          <div style={{ fontSize: 12, color: "#555" }}>{user.name}</div>
        </div>

        <div style={{ flex: 1, overflow: "auto", padding: "16px 0" }}>
          <div style={{ fontSize: 9, letterSpacing: 3, color: "#333", textTransform: "uppercase", padding: "0 20px", marginBottom: 8 }}>projetos</div>

          {loadingProjects ? (
            <div style={{ padding: "0 20px", color: "#555", fontSize: 11 }}>carregando...</div>
          ) : projects.length === 0 ? (
            <div style={{ padding: "0 20px", color: "#333", fontSize: 11 }}>nenhum projeto</div>
          ) : (
            projects.map((p) => (
              <div key={p.id}
                onClick={() => openProject(p)}
                style={{
                  padding: "10px 20px",
                  cursor: "pointer",
                  background: selectedProject?.id === p.id ? "#161616" : "transparent",
                  borderLeft: selectedProject?.id === p.id ? "2px solid #c8ff00" : "2px solid transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transition: "background 0.1s",
                }}
                onMouseEnter={(e) => { if (selectedProject?.id !== p.id) e.currentTarget.style.background = "#111"; }}
                onMouseLeave={(e) => { if (selectedProject?.id !== p.id) e.currentTarget.style.background = "transparent"; }}
              >
                <div>
                  <div style={{ fontSize: 12, color: selectedProject?.id === p.id ? "#f0f0f0" : "#888" }}>{p.title}</div>
                  <div style={{ fontSize: 10, color: "#333", marginTop: 2 }}>{p._count?.tasks ?? 0} tarefas</div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteProject(p.id); }} style={{
                  background: "none", border: "none", color: "#333", cursor: "pointer", fontSize: 14, lineHeight: 1,
                  padding: 4,
                }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "#d0021b"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "#333"}
                >×</button>
              </div>
            ))
          )}
        </div>

        <div style={{ padding: "16px 20px", borderTop: "1px solid #1a1a1a" }}>
          <button onClick={() => setShowProjectForm(true)} style={{
            width: "100%", padding: "10px", background: "#c8ff00", border: "none",
            color: "#0a0a0a", fontSize: 10, letterSpacing: 2, fontWeight: 700,
            textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit",
          }}>
            + novo projeto
          </button>
          <button onClick={onLogout} style={{
            width: "100%", padding: "8px", marginTop: 8, background: "none",
            border: "1px solid #1a1a1a", color: "#333", fontSize: 10,
            letterSpacing: 2, cursor: "pointer", fontFamily: "inherit", textTransform: "uppercase",
          }}
            onMouseEnter={(e) => e.currentTarget.style.color = "#888"}
            onMouseLeave={(e) => e.currentTarget.style.color = "#333"}
          >
            sair
          </button>
        </div>
      </div>

      {/* main */}
      <div style={mainArea}>
        {error && (
          <div style={{
            marginBottom: 20, padding: "10px 14px",
            background: "rgba(208,2,27,0.12)", border: "1px solid rgba(208,2,27,0.3)",
            color: "#ff4d4d", fontSize: 12, borderRadius: 2,
            display: "flex", justifyContent: "space-between",
          }}>
            {error}
            <span onClick={() => setError("")} style={{ cursor: "pointer" }}>×</span>
          </div>
        )}

        {view === "projects" && (
          <div style={{ animation: "fadeIn 0.2s ease" }}>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 9, letterSpacing: 4, color: "#c8ff00", textTransform: "uppercase", marginBottom: 8 }}>
                dashboard
              </div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>
                seus projetos
              </h2>
            </div>

            {projects.length === 0 && !loadingProjects ? (
              <div style={{
                border: "1px dashed #1a1a1a", padding: 48, textAlign: "center",
                color: "#333", fontSize: 13,
              }}>
                nenhum projeto ainda.<br />
                <span
                  onClick={() => setShowProjectForm(true)}
                  style={{ color: "#c8ff00", cursor: "pointer", textDecoration: "underline" }}
                >
                  criar o primeiro
                </span>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
                {projects.map((p) => (
                  <ProjectCard key={p.id} project={p} onClick={() => openProject(p)} onDelete={() => deleteProject(p.id)} />
                ))}
              </div>
            )}
          </div>
        )}

        {view === "tasks" && selectedProject && (
          <div style={{ animation: "fadeIn 0.2s ease" }}>
            <div style={{ marginBottom: 32, display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span
                    onClick={() => setView("projects")}
                    style={{ fontSize: 11, color: "#555", cursor: "pointer", letterSpacing: 1 }}
                    onMouseEnter={(e) => e.currentTarget.style.color = "#c8ff00"}
                    onMouseLeave={(e) => e.currentTarget.style.color = "#555"}
                  >
                    projetos
                  </span>
                  <span style={{ color: "#333" }}>/</span>
                  <span style={{ fontSize: 11, color: "#888" }}>{selectedProject.title}</span>
                </div>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>
                  {selectedProject.title}
                </h2>
                {selectedProject.description && (
                  <p style={{ margin: "6px 0 0", color: "#555", fontSize: 12 }}>{selectedProject.description}</p>
                )}
              </div>
              <button onClick={() => setShowTaskForm(true)} style={{
                padding: "10px 20px", background: "#c8ff00", border: "none",
                color: "#0a0a0a", fontSize: 10, letterSpacing: 2, fontWeight: 700,
                textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit",
              }}>
                + nova tarefa
              </button>
            </div>

            {loadingTasks ? (
              <div style={{ color: "#555", fontSize: 12 }}>carregando tarefas...</div>
            ) : tasks.length === 0 ? (
              <div style={{
                border: "1px dashed #1a1a1a", padding: 48, textAlign: "center",
                color: "#333", fontSize: 13,
              }}>
                nenhuma tarefa neste projeto.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {tasks.map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    onDelete={() => deleteTask(t.id)}
                    onStatusChange={(s) => updateTaskStatus(t.id, s)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {showProjectForm && (
        <ProjectFormModal
          token={token}
          onClose={() => setShowProjectForm(false)}
          onCreated={(p) => { setProjects((ps) => [p, ...ps]); setShowProjectForm(false); }}
        />
      )}

      {showTaskForm && selectedProject && (
        <TaskFormModal
          token={token}
          projectId={selectedProject.id}
          onClose={() => setShowTaskForm(false)}
          onCreated={(t) => { setTasks((ts) => [t, ...ts]); setShowTaskForm(false); }}
        />
      )}
    </div>
  );
}

function ProjectCard({ project, onClick, onDelete }) {
  return (
    <div
      onClick={onClick}
      style={{
        border: "1px solid #1a1a1a",
        padding: 20,
        cursor: "pointer",
        transition: "border-color 0.15s, background 0.15s",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#c8ff00";
        e.currentTarget.style.background = "#0d0d0d";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#1a1a1a";
        e.currentTarget.style.background = "transparent";
      }}
    >
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(); }}
        style={{
          position: "absolute", top: 12, right: 12,
          background: "none", border: "none", color: "#333",
          cursor: "pointer", fontSize: 16, lineHeight: 1, padding: 4,
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = "#d0021b"}
        onMouseLeave={(e) => e.currentTarget.style.color = "#333"}
      >×</button>
      <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8, paddingRight: 24 }}>{project.title}</div>
      {project.description && (
        <div style={{ fontSize: 11, color: "#555", marginBottom: 12, lineHeight: 1.5 }}>{project.description}</div>
      )}
      <div style={{ fontSize: 10, color: "#333", letterSpacing: 1 }}>
        {project._count?.tasks ?? 0} tarefa{project._count?.tasks !== 1 ? "s" : ""}
      </div>
    </div>
  );
}

function TaskRow({ task, onDelete, onStatusChange }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{
      border: "1px solid #1a1a1a",
      background: "#0d0d0d",
      transition: "border-color 0.15s",
    }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = "#2a2a2a"}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = "#1a1a1a"}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px" }}>
        <div style={{
          width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
          background: PRIORITY_COLORS[task.priority],
        }} />

        <div style={{ flex: 1, fontSize: 13 }}>{task.title}</div>

        <select
          value={task.status}
          onChange={(e) => onStatusChange(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "transparent",
            border: "1px solid #2a2a2a",
            color: STATUS_COLORS[task.status],
            padding: "4px 8px",
            fontSize: 10,
            letterSpacing: 1,
            cursor: "pointer",
            outline: "none",
            fontFamily: "inherit",
          }}
        >
          {Object.entries(STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v} style={{ background: "#111", color: "#f0f0f0" }}>{l}</option>
          ))}
        </select>

        <span style={{
          fontSize: 9, letterSpacing: 2, textTransform: "uppercase",
          color: PRIORITY_COLORS[task.priority], padding: "3px 6px",
          border: `1px solid ${PRIORITY_COLORS[task.priority]}22`,
        }}>
          {PRIORITY_LABELS[task.priority]}
        </span>

        <button onClick={() => setOpen((o) => !o)} style={{
          background: "none", border: "none", color: "#555",
          cursor: "pointer", fontSize: 10, letterSpacing: 1, fontFamily: "inherit",
        }}>
          {open ? "▲" : "▼"}
        </button>

        <button onClick={onDelete} style={{
          background: "none", border: "none", color: "#333",
          cursor: "pointer", fontSize: 14, lineHeight: 1,
        }}
          onMouseEnter={(e) => e.currentTarget.style.color = "#d0021b"}
          onMouseLeave={(e) => e.currentTarget.style.color = "#333"}
        >×</button>
      </div>

      {open && (
        <div style={{ padding: "0 16px 14px 34px", fontSize: 11, color: "#555", lineHeight: 1.6, borderTop: "1px solid #1a1a1a", paddingTop: 12 }}>
          {task.description || "sem descricao"}
          {task.dueDate && (
            <div style={{ marginTop: 6, color: "#444" }}>
              vence em: {new Date(task.dueDate).toLocaleDateString("pt-BR")}
            </div>
          )}
          {task.assignee && (
            <div style={{ marginTop: 4, color: "#444" }}>
              responsavel: {task.assignee.name}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
    }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: "#0d0d0d", border: "1px solid #222",
        width: 440, padding: 28, animation: "fadeIn 0.15s ease",
        fontFamily: "'JetBrains Mono','Courier New',monospace",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#c8ff00", textTransform: "uppercase" }}>{title}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#555", cursor: "pointer", fontSize: 18 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ProjectFormModal({ token, onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!form.title.trim()) { setError("titulo obrigatorio"); return; }
    setLoading(true);
    try {
      const p = await apiFetch("/projects", {
        method: "POST",
        body: JSON.stringify(form),
      }, token);
      onCreated(p);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <Modal title="novo projeto" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Field label="titulo" value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <div>
          <label style={{ display: "block", fontSize: 10, letterSpacing: 3, color: "#555", textTransform: "uppercase", marginBottom: 8 }}>
            descricao
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            style={{
              width: "100%", padding: "12px 14px", background: "#111",
              border: "1px solid #222", borderRadius: 2, color: "#f0f0f0",
              fontSize: 13, fontFamily: "inherit", outline: "none", resize: "vertical",
            }}
            onFocus={(e) => e.target.style.borderColor = "#c8ff00"}
            onBlur={(e) => e.target.style.borderColor = "#222"}
          />
        </div>
        {error && <div style={{ color: "#ff4d4d", fontSize: 11 }}>{error}</div>}
        <button onClick={submit} disabled={loading} style={{
          padding: "12px", background: "#c8ff00", border: "none",
          color: "#0a0a0a", fontSize: 10, letterSpacing: 2, fontWeight: 700,
          textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          {loading && <Spinner />} criar projeto
        </button>
      </div>
    </Modal>
  );
}

function TaskFormModal({ token, projectId, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: "", description: "", status: "TODO",
    priority: "MEDIUM", dueDate: "", assigneeId: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!form.title.trim()) { setError("titulo obrigatorio"); return; }
    setLoading(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || undefined,
        status: form.status,
        priority: form.priority,
        projectId,
        dueDate: form.dueDate || undefined,
        assigneeId: form.assigneeId ? parseInt(form.assigneeId) : undefined,
      };
      const t = await apiFetch("/tasks", { method: "POST", body: JSON.stringify(payload) }, token);
      onCreated(t);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };

  const selectStyle = {
    width: "100%", padding: "12px 14px", background: "#111",
    border: "1px solid #222", borderRadius: 2, color: "#f0f0f0",
    fontSize: 13, fontFamily: "inherit", outline: "none",
  };

  return (
    <Modal title="nova tarefa" onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="titulo" value={form.title} onChange={(v) => setForm((f) => ({ ...f, title: v }))} />
        <Field label="descricao" value={form.description} onChange={(v) => setForm((f) => ({ ...f, description: v }))} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 10, letterSpacing: 3, color: "#555", textTransform: "uppercase", marginBottom: 8 }}>status</label>
            <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))} style={selectStyle}>
              {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 10, letterSpacing: 3, color: "#555", textTransform: "uppercase", marginBottom: 8 }}>prioridade</label>
            <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))} style={selectStyle}>
              {Object.entries(PRIORITY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>

        <Field label="data de vencimento" type="date" value={form.dueDate} onChange={(v) => setForm((f) => ({ ...f, dueDate: v }))} />
        <Field label="id do responsavel (opcional)" value={form.assigneeId} onChange={(v) => setForm((f) => ({ ...f, assigneeId: v }))} />

        {error && <div style={{ color: "#ff4d4d", fontSize: 11 }}>{error}</div>}

        <button onClick={submit} disabled={loading} style={{
          padding: "12px", background: "#c8ff00", border: "none",
          color: "#0a0a0a", fontSize: 10, letterSpacing: 2, fontWeight: 700,
          textTransform: "uppercase", cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          marginTop: 4,
        }}>
          {loading && <Spinner />} criar tarefa
        </button>
      </div>
    </Modal>
  );
}

export default function App() {
  const { token, user, login, logout } = useAuth();

  if (!token || !user) {
    return <AuthScreen onLogin={login} />;
  }

  return <Dashboard user={user} token={token} onLogout={logout} />;
}
