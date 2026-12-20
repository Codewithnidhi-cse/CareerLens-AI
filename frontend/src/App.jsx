import AccountSettings from "./AccountSettings";
import PrivacyPolicy from "./PrivacyPolicy";
import AdminDashboard from "./AdminDashboard";
import { supabase } from "./supabase";
import Login from "./AuthPage.jsx";
import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import { jsPDF } from "jspdf";
import {
  BrainCircuit, LayoutDashboard, FileSearch,
  Target, ChartNoAxesColumn, Route,
  MessagesSquare, History, UploadCloud,
  Download, Trash2, CheckCircle2,
  AlertCircle, FileText, Sparkles,
  ArrowRight, LoaderCircle, LogOut, ShieldCheck
} from "lucide-react";
import "./App.css";

const API =
      import.meta.env.VITE_API_URL ||
       "http://127.0.0.1:8002/api";

const navigation = [
  ["Dashboard", LayoutDashboard],
  ["Resume Analyzer", FileSearch],
  ["Job Matcher", Target],
  ["Skill Gap", ChartNoAxesColumn],
  ["Learning Roadmap", Route],
  ["Mock Interview", MessagesSquare],
  ["Analysis History", History],
  ["Account Settings", ShieldCheck]
];
function Dashboard({ session }) {
  const [page, setPage] = useState("Dashboard");
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminCheckError, setAdminCheckError] = useState("");

  useEffect(() => {
    let active = true;
    setIsAdmin(false);
    setAdminCheckError("");
    async function checkAdmin() {
      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (!active) return;
      setIsAdmin(!error && Boolean(data));
      if (error) setAdminCheckError("Unable to verify admin permissions.");
      if (error || !data) {
        setPage(previous => previous === "Admin Analytics" ? "Dashboard" : previous);
      }
    }
    checkAdmin().catch(() => {
      if (active) setAdminCheckError("Unable to verify admin permissions.");
    });
    return () => { active = false; };
  }, [session.user.id, session.access_token]);

  const visibleNavigation = isAdmin
    ? [...navigation, ["Admin Analytics", ShieldCheck]]
    : navigation;

  const apiClient = useMemo(() => {
  const client = axios.create({
    baseURL: API,
    headers: {
      Authorization: `Bearer ${session.access_token}`
    }
  });

  client.interceptors.request.use((config) => {
    if (config.method === "get") {
      config.timeout = 20000;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,

    async (error) => {
      const config = error.config;
      const status = error.response?.status;

      const temporaryError =
        !error.response ||
        [502, 503, 504].includes(status);

      if (
        !config ||
        config.method !== "get" ||
        !temporaryError
      ) {
        return Promise.reject(error);
      }

      config.retryCount = config.retryCount || 0;

      if (config.retryCount >= 5) {
        return Promise.reject(error);
      }

      config.retryCount += 1;

      await new Promise((resolve) =>
        setTimeout(resolve, 5000)
      );

      return client(config);
    }
  );

  return client;
}, [session.access_token]);

  const showError = (err, fallback) => {
    const detail = err.response?.data?.detail;
    setError(
      typeof detail === "string"
        ? detail
        : fallback
    );
  };

  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = async () => {
  setHistoryLoading(true);

  try {
    const response = await apiClient.get("/history");

    setHistory(
      Array.isArray(response.data) ? response.data : []
    );
  } catch (err) {
    showError(err, "Unable to load analysis history.");
  } finally {
    setHistoryLoading(false);
  }
};

  useEffect(() => {
    loadHistory();
  }, [apiClient]);

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) setError(error.message);
  };

  const { getRootProps, getInputProps, isDragActive } =
    useDropzone({
      accept: { "application/pdf": [".pdf"] },
      multiple: false,
      maxSize: 10 * 1024 * 1024,
      onDrop: (accepted, rejected) => {
        if (rejected.length) {
          setError("Upload a PDF smaller than 10 MB.");
          return;
        }

        if (accepted.length) {
          setFile(accepted[0]);
          setError("");
        }
      }
    });

  const analyze = async (event) => {
    event.preventDefault();

    if (
      !file ||
      !title.trim() ||
      description.trim().length < 20
    ) {
      setError(
        "Upload a resume, enter a job title and a detailed job description."
      );
      return;
    }

    setLoading(true);
    setError("");

    const data = new FormData();
    data.append("resume", file);
    data.append("job_title", title);
    data.append("job_description", description);

    try {
      const response = await apiClient.post(
        "/analyze",
        data
      );

      setResult(response.data);
      setAnswers({});
      setPage("Dashboard");
      await loadHistory();

    } catch (err) {
      showError(
        err,
        "Analysis failed. Check the backend server."
      );
    } finally {
      setLoading(false);
    }
  };

  const openHistory = async (id) => {
    try {
      const response = await apiClient.get(
        `/history/${id}`
      );

      setResult(response.data);
      setAnswers({});
      setError("");
      setPage("Dashboard");

    } catch (err) {
      showError(err, "Unable to open this analysis.");
    }
  };

  const removeHistory = async (id) => {
    if (!window.confirm("Delete this analysis?")) {
      return;
    }

    try {
      await apiClient.delete(`/history/${id}`);

      if (result?.id === id) {
        setResult(null);
        setAnswers({});
      }

      await loadHistory();

    } catch (err) {
      showError(err, "Unable to delete analysis.");
    }
  };

  const downloadReport = () => {
    if (!result) return;

    const doc = new jsPDF();
    let y = 20;

    const write = (value, size = 11) => {
      doc.setFontSize(size);

      const lines = doc.splitTextToSize(
        String(value),
        175
      );

      lines.forEach((line) => {
        if (y > 275) {
          doc.addPage();
          y = 20;
        }

        doc.text(line, 17, y);
        y += 7;
      });

      y += 3;
    };

    doc.setTextColor(99, 91, 223);
    write("CareerLens AI", 24);

    doc.setTextColor(30, 41, 59);
    write("Career Intelligence Report", 16);

    write(`Job Role: ${result.job_title}`);
    write(`Resume: ${result.filename}`);
    write(`Match Score: ${result.match_score}%`);
    write(`Semantic Score: ${result.semantic_score}%`);
    write(`Status: ${result.status}`);

    write("Matched Skills", 15);
    write(
      result.matched_skills.join(", ") ||
      "None detected"
    );

    write("Missing Skills", 15);
    write(
      result.missing_skills.join(", ") ||
      "None detected"
    );

    write("Learning Roadmap", 15);

    result.roadmap.forEach((item) => {
      write(`Week ${item.week}: ${item.skill}`, 12);
      item.tasks.forEach((task) => write(`- ${task}`));
    });

    write("Interview Questions", 15);

    result.interview_questions.forEach((q, i) => {
      write(`${i + 1}. ${q}`);
    });

    write(
      "This report provides an estimated compatibility score, not a hiring decision. Undetected skills are not necessarily absent."
    );

    doc.save("CareerLens-Analysis.pdf");
  };

  const skillList = (skills, type) => (
    <div className="skills">
      {skills.length ? (
        skills.map((skill) => (
          <span
            className={`skill ${type}`}
            key={skill}
          >
            {skill}
          </span>
        ))
      ) : (
        <p className="muted">No skills detected.</p>
      )}
    </div>
  );

  const emptyState = () => (
    <div className="panel empty">
      <FileSearch size={45} />
      <h2>No analysis yet</h2>

      <p>
        Upload your resume to unlock career insights.
      </p>

      <button
        className="primary"
        onClick={() => setPage("Resume Analyzer")}
      >
        Analyze Resume <ArrowRight size={17} />
      </button>
    </div>
  );

  const scoreRing = () => (
    <div className="score-section">
      <div
        className="score-ring"
        style={{
          background: `conic-gradient(
            #635bdf ${result.match_score}%,
            #eeecff 0
          )`
        }}
      >
        <div className="score-inner">
          <strong>{result.match_score}%</strong>
          <span>Job compatibility</span>
        </div>
      </div>

      <span className="status">
        {result.status}
      </span>
    </div>
  );

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={27} />
          </div>

          <div>
            <h2>CareerLens<span> AI</span></h2>
            <small>CAREER INTELLIGENCE</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {visibleNavigation.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${
                page === name ? "active" : ""
              }`}
              onClick={() => {
                setPage(name);
                setError("");

                if (name === "Analysis History") {
                  loadHistory();
                }
              }}
            >
              <Icon size={19} />
              {name}
            </button>
          ))}
        </nav>

        <div
          style={{
            padding: "14px",
            margin: "15px 0",
            background: "#f0efff",
            borderRadius: "12px"
          }}
        >
          <small style={{ color: "#635bdf" }}>
            SIGNED IN AS
          </small>

          <p
            style={{
              fontSize: "12px",
              overflowWrap: "anywhere",
              margin: "8px 0",
              color: "#17233e"
            }}
          >
            {session.user.email}
          </p>

          <button
            className="secondary"
            onClick={logout}
            style={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>

        <div className="sidebar-bottom">
  <Sparkles size={22} />
  <h4>Build your future</h4>
  <p>Turn your skills into opportunities.</p>
  <small>CareerLens AI - v2.0</small>

  <a
    href="/privacy"
    style={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginTop: "15px",
      color: "#635bdf",
      fontSize: "13px",
      fontWeight: "600",
      textDecoration: "none"
    }}
  >
    <ShieldCheck size={17} />
    Privacy Policy
  </a>
</div>

      </aside>

      <main className="main">

        <header className="topbar">
          <span>Workspace / {page}</span>

          <span className="engine-label">
            <BrainCircuit size={16} /> NLP Powered
          </span>
        </header>

        <div className="content">

          <div className="page-heading">
            <div>
              <h1>{page}</h1>

              <p>
                Discover your strengths and prepare
                for your next opportunity.
              </p>
            </div>

            <button
              className="primary"
              onClick={() => {
                setPage("Resume Analyzer");
                setError("");
              }}
            >
              <Sparkles size={17} /> New Analysis
            </button>
          </div>
{historyLoading && (
  <div className="server-loading" role="status">
    <div className="server-spinner"></div>

    <div>
      <strong>Connecting to CareerLens AI...</strong>
      <p>
        Please wait. The server may take a minute
        to start after inactivity.
      </p>
    </div>
  </div>
)}
          {error && (
            <div className="error">
              <AlertCircle size={20} /> {error}
            </div>
          )}

          {adminCheckError && (
            <p className="muted">{adminCheckError}</p>
          )}

          {page === "Admin Analytics" && isAdmin && (
            <AdminDashboard api={apiClient} />
          )}
           {page === "Account Settings" && (
            <AccountSettings
            session={session}
            api={apiClient}
            isAdmin={isAdmin}
            />
          )}
          {/* DASHBOARD */}

          {page === "Dashboard" && (
            <>
              <div className="hero">
                <div>
                  <span className="hero-label">
                    AI CAREER WORKSPACE
                  </span>

                  <h2>
                    Your next opportunity starts here.
                  </h2>

                  <p>
                    Analyze your resume, discover skill
                    gaps and build a smarter career plan.
                  </p>

                  <button
                    className="primary"
                    onClick={() =>
                      setPage("Resume Analyzer")
                    }
                  >
                    Get Started
                    <ArrowRight size={17} />
                  </button>
                </div>

                <BrainCircuit className="hero-icon" />
              </div>

              <div className="stats">
                {[
                  [
                    "Job Match",
                    result
                      ? `${result.match_score}%`
                      : "--",
                    Target
                  ],
                  [
                    "Matched Skills",
                    result?.matched_skills.length ?? "--",
                    CheckCircle2
                  ],
                  [
                    "Missing Skills",
                    result?.missing_skills.length ?? "--",
                    ChartNoAxesColumn
                  ],
                  [
                    "Total Analyses",
                    history.length,
                    History
                  ]
                ].map(([label, value, Icon]) => (
                  <div className="panel stat" key={label}>
                    <div className="stat-icon">
                      <Icon size={21} />
                    </div>

                    <p>{label}</p>
                    <h2>{value}</h2>
                  </div>
                ))}
              </div>

              {result ? (
                <>
                  <div className="two-columns">

                    <div className="panel">
                      <h3>Resume Compatibility</h3>

                      <p className="muted">
                        {result.job_title}
                      </p>

                      {scoreRing()}
                    </div>

                    <div className="panel">
                      <h3>Skill Overview</h3>

                      <h4>Matched Skills</h4>

                      {skillList(
                        result.matched_skills,
                        "matched"
                      )}

                      <h4>Missing Skills</h4>

                      {skillList(
                        result.missing_skills,
                        "missing"
                      )}
                    </div>

                  </div>

                  <div className="panel report-row">
                    <div>
                      <h3>Your career analysis report</h3>

                      <p className="muted">
                        Download your complete insights.
                      </p>
                    </div>

                    <button
                      className="primary"
                      onClick={downloadReport}
                    >
                      <Download size={18} />
                      Download PDF
                    </button>
                  </div>
                </>
              ) : (
                emptyState()
              )}
            </>
          )}

          {/* RESUME ANALYZER */}

          {page === "Resume Analyzer" && (
            <form
              className="panel analysis-form"
              onSubmit={analyze}
            >
              <h3>Upload your resume</h3>

              <p className="muted">
                PDF format only. Maximum size 10 MB.
              </p>

              <div
                {...getRootProps()}
                className={`dropzone ${
                  isDragActive ? "dragging" : ""
                }`}
              >
                <input {...getInputProps()} />
                <UploadCloud size={42} />

                <h3>
                  {file
                    ? file.name
                    : "Drag and drop your resume"}
                </h3>

                <p>
                  {file
                    ? "Click to replace file"
                    : "or click to browse files"}
                </p>
              </div>

              <label>Target Job Title</label>

              <input
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="e.g. Machine Learning Intern"
                required
              />

              <label>Job Description</label>

              <textarea
                rows={7}
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                placeholder="Paste the complete job description here..."
                required
              />

              <button
                type="submit"
                className="primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle
                      className="spin"
                      size={19}
                    />
                    Analyzing your resume...
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Analyze Resume
                  </>
                )}
              </button>
            </form>
          )}

          {/* JOB MATCHER */}

          {page === "Job Matcher" && (
            result ? (
              <div className="panel">

                <h3>{result.job_title}</h3>

                {scoreRing()}

                {[
                  [
                    "Semantic Similarity",
                    result.semantic_score
                  ],
                  [
                    "Skill Coverage",
                    result.skill_score
                  ]
                ].map(([label, value]) => (
                  <div className="metric" key={label}>

                    <div className="metric-label">
                      <span>{label}</span>

                      <strong>
                        {value == null
                          ? "N/A"
                          : `${value}%`}
                      </strong>
                    </div>

                    <div className="progress">
                      <div
                        style={{
                          width: `${value ?? 0}%`
                        }}
                      />
                    </div>

                  </div>
                ))}

                <p className="muted">
                  Estimated compatibility based on
                  semantic similarity and detected skills.
                  This is not a certified ATS score.
                </p>

              </div>
            ) : (
              emptyState()
            )
          )}

          {/* SKILL GAP */}

          {page === "Skill Gap" && (
            result ? (
              <>
                <div className="two-columns">

                  <div className="panel">
                    <h3>Matched Skills</h3>

                    {skillList(
                      result.matched_skills,
                      "matched"
                    )}
                  </div>

                  <div className="panel">
                    <h3>Skills to Learn</h3>

                    {skillList(
                      result.missing_skills,
                      "missing"
                    )}

                    <p className="muted">
                      Undetected skills may already be
                      part of your knowledge.
                    </p>
                  </div>

                </div>

                <div className="panel">
                  <h3>Resume Skill Categories</h3>

                  {Object.entries(
                    result.skill_categories
                  ).map(([category, skills]) => (
                    <div key={category}>
                      <h4>{category}</h4>
                      {skillList(skills, "neutral")}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              emptyState()
            )
          )}

          {/* LEARNING ROADMAP */}

          {page === "Learning Roadmap" && (
            result ? (
              <div className="roadmap">

                {result.roadmap.length === 0 && (
                  <div className="panel">
                    No missing skills detected in the
                    supported skill vocabulary.
                  </div>
                )}

                {result.roadmap.map((item) => (
                  <div
                    className="panel roadmap-card"
                    key={item.week}
                  >
                    <span className="week">
                      WEEK {item.week}
                    </span>

                    <h2>{item.skill}</h2>

                    {item.tasks.map((task) => (
                      <p className="task" key={task}>
                        <CheckCircle2 size={18} />
                        {task}
                      </p>
                    ))}
                  </div>
                ))}

              </div>
            ) : (
              emptyState()
            )
          )}

          {/* MOCK INTERVIEW */}

          {page === "Mock Interview" && (
            result ? (
              <>
                <div className="panel">
                  <h3>Interview Practice</h3>

                  <p className="muted">
                    Practice role-based questions.
                    Answers are not automatically graded.
                  </p>
                </div>

                {result.interview_questions.map(
                  (q, i) => (
                    <div
                      className="panel question"
                      key={i}
                    >
                      <span className="week">
                        QUESTION {i + 1}
                      </span>

                      <h3>{q}</h3>

                      <textarea
                        rows={3}
                        placeholder="Write your practice answer..."
                        value={answers[i] || ""}
                        onChange={(e) =>
                          setAnswers((previous) => ({
                            ...previous,
                            [i]: e.target.value
                          }))
                        }
                      />
                    </div>
                  )
                )}
              </>
            ) : (
              emptyState()
            )
          )}

          {/* ANALYSIS HISTORY */}

          {page === "Analysis History" && (
            <div className="panel">

              <h3>Previous Analyses</h3>

              {(!Array.isArray(history) || history.length === 0) && (
                <p className="muted">
                  No saved analyses.
                </p>
              )}

              {(Array.isArray(history) ? history : []).map((item) => (
                <div
                  className="history-row"
                  key={item.id}
                >
                  <div className="history-icon">
                    <FileText size={23} />
                  </div>

                  <div className="history-info">
                    <strong>{item.job_title}</strong>

                    <p>{item.filename}</p>

                    <small>
                      {item.created_at
                        ? new Date(
                            item.created_at
                          ).toLocaleString()
                        : ""}
                    </small>
                  </div>

                  <strong className="purple">
                    {item.match_score}%
                  </strong>

                  <button
                    className="secondary"
                    onClick={() =>
                      openHistory(item.id)
                    }
                  >
                    View
                  </button>

                  <button
                    className="delete"
                    aria-label="Delete analysis"
                    onClick={() =>
                      removeHistory(item.id)
                    }
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              ))}

            </div>
          )}

          <footer>
            CareerLens AI | Machine Learning & NLP
          </footer>

        </div>
      </main>
    </div>
  );
}

/* AUTHENTICATION AND SESSION MANAGEMENT */

function App() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const { data: listener } =
      supabase.auth.onAuthStateChange(
        (_event, nextSession) => {
          if (active) {
            setSession(nextSession);
            setChecking(false);
          }
        }
      );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);
  if (
  window.location.pathname.replace(/\/+$/, "") === "/privacy"
) {
  return (
    <PrivacyPolicy
      onBack={() => window.location.assign("/")}
    />
  );
}
  if (checking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f5f7fc",
          color: "#635bdf"
        }}
      >
        <div style={{ textAlign: "center" }}>
          <BrainCircuit size={45} />
          <h2>CareerLens AI</h2>
          <p>Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return (
    <Dashboard
      key={session.user.id}
      session={session}
    />
  );
}

export default App;
