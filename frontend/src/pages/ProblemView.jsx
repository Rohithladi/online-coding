import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import axios from "axios";
import { API_BASE_URL } from "../config";

export default function ProblemView() {
  const [success, setSuccess] = useState(null);
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState("cpp");
  const [userCode, setUserCode] = useState("");
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState("description");
  const [testResults, setTestResults] = useState([]);
  const [activeResultTab, setActiveResultTab] = useState(0);
  const editorContainerRef = useRef(null);

  useEffect(() => {
    async function fetchProblem() {
      try {
        const res = await axios.get(`${API_BASE_URL}/problems/${id}`);
        setProblem(res.data);
      } catch (err) {
        console.error("Failed to load problem", err);
      }
    }
    fetchProblem();
  }, [id]);

  const handleRun = async () => {
    if (!problem) return;
    setIsRunning(true);
    setOutput("Running test cases...");
    setSuccess(null);
    setTestResults([]);

    try {
      const res = await axios.post(`${API_BASE_URL}/run`, {
        code: userCode,
        language,
        problemId: problem._id,
      });

      setSuccess(res.data.success);
      setTestResults(res.data.results);
      setActiveResultTab(0);

      const formattedOutput = res.data.results
        .map(
          (r, i) =>
            `Test case #${i + 1}:\nInput:\n${r.input}\nExpected Output:\n${r.expected}\nYour Output:\n${r.output}\nResult: ${
              r.passed ? "✅ Passed" : "❌ Failed"
            }\n${r.error ? "Error: " + r.error : ""}`
        )
        .join("\n---------------------------\n");

      setOutput(formattedOutput);
    } catch (err) {
      setOutput("Error running code.");
      setSuccess(false);
    }

    setIsRunning(false);
  };

  const handleSubmit = async () => {
    if (!problem) return;
    setIsRunning(true);
    setOutput("");
    setTestResults([]);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setOutput("You must be logged in to submit.");
        setSuccess(false);
        setIsRunning(false);
        return;
      }

      const res = await axios.post(
        `${API_BASE_URL}/submit`,
        { code: userCode, language, problemId: id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { results, passedAll } = res.data;
      setTestResults(results);
      setActiveResultTab(0);
      setSuccess(passedAll);

      const formattedOutput = results
        .map(
          (r, i) =>
            `Test case #${i + 1}:\nInput:\n${r.input}\nExpected:\n${r.expected}\nOutput:\n${r.output}\nPassed: ${
              r.passed ? "✅" : "❌"
            }\n`
        )
        .join("\n------------------\n");

      setOutput(
        formattedOutput +
          (passedAll ? "\n🎉 All test cases passed!" : "\n❌ Some test cases failed.")
      );
    } catch (err) {
      setOutput("Error submitting code.");
      setSuccess(false);
    }

    setIsRunning(false);
  };

  const difficultyConfig = {
    Easy: {
      color: "text-emerald-400",
      bg: "bg-emerald-400/10 border-emerald-400/30",
      dot: "bg-emerald-400",
      glow: "rgba(52,211,153,0.8)",
    },
    Medium: {
      color: "text-amber-400",
      bg: "bg-amber-400/10 border-amber-400/30",
      dot: "bg-amber-400",
      glow: "rgba(251,191,36,0.8)",
    },
    Hard: {
      color: "text-rose-400",
      bg: "bg-rose-400/10 border-rose-400/30",
      dot: "bg-rose-400",
      glow: "rgba(248,113,113,0.8)",
    },
  };

  const diff = difficultyConfig[problem?.difficulty] || difficultyConfig["Medium"];

  if (!problem)
    return (
      <div className="flex h-screen items-center justify-center bg-[#0e0e10]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-2 border-violet-500/20"></div>
            <div className="absolute inset-0 rounded-full border-t-2 border-violet-500 animate-spin"></div>
          </div>
          <p className="text-zinc-500 text-sm font-mono tracking-widest uppercase">
            Loading Problem
          </p>
        </div>
      </div>
    );

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{
        background: "#0e0e10",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      }}
    >
      {/* ─── Left Panel ─── */}
      <div
        className="w-[46%] flex flex-col border-r"
        style={{ borderColor: "#1e1e24" }}
      >
        {/* Problem Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: "#1e1e24", background: "#111114" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-2 h-2 rounded-full flex-shrink-0 bg-violet-500"
              style={{ boxShadow: "0 0 8px rgba(139,92,246,0.8)" }}
            ></div>
            <h1
              className="text-base font-bold text-white tracking-tight truncate"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
            >
              {problem.title}
            </h1>
          </div>
          <span
            className={`flex-shrink-0 flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md border ml-3 ${diff.bg} ${diff.color}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${diff.dot}`}
              style={{ boxShadow: `0 0 5px ${diff.glow}` }}
            ></span>
            {problem.difficulty}
          </span>
        </div>

        {/* Tabs */}
        <div
          className="flex border-b px-2"
          style={{ borderColor: "#1e1e24", background: "#111114" }}
        >
          {["description", "testcases", "hints"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-xs font-bold uppercase tracking-widest transition-all relative ${
                activeTab === tab
                  ? "text-violet-400"
                  : "text-zinc-600 hover:text-zinc-400"
              }`}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-violet-500 rounded-t-full"></span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
          style={{ scrollbarWidth: "thin", scrollbarColor: "#2d2d35 transparent" }}
        >
          {activeTab === "description" && (
            <>
              <p
                className="text-zinc-400 text-sm leading-relaxed"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
              >
                {problem.description}
              </p>

              {problem.constraints && (
                <div
                  className="rounded-xl border p-4"
                  style={{ background: "#161619", borderColor: "#2a2a33" }}
                >
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">
                    Constraints
                  </p>
                  <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line font-mono">
                    {problem.constraints}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div
                  className="rounded-xl border p-4"
                  style={{ background: "#161619", borderColor: "#2a2a33" }}
                >
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Sample Input
                  </p>
                  <pre className="text-emerald-400 text-sm font-mono whitespace-pre-wrap">
                    {problem.sampleInput}
                  </pre>
                </div>
                <div
                  className="rounded-xl border p-4"
                  style={{ background: "#161619", borderColor: "#2a2a33" }}
                >
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Sample Output
                  </p>
                  <pre className="text-sky-400 text-sm font-mono whitespace-pre-wrap">
                    {problem.sampleOutput}
                  </pre>
                </div>
              </div>

              {problem.tags && problem.tags.length > 0 && (
                <div>
                  <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">
                    Tags
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {problem.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full text-xs font-semibold"
                        style={{
                          background: "rgba(139,92,246,0.08)",
                          border: "1px solid rgba(139,92,246,0.25)",
                          color: "#a78bfa",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div
                className="flex gap-4 text-xs text-zinc-700 font-mono pt-2 border-t"
                style={{ borderColor: "#1e1e24" }}
              >
                <span>ID: {problem._id?.slice(-8)}</span>
                {problem.createdAt && (
                  <span>{new Date(problem.createdAt).toLocaleDateString()}</span>
                )}
              </div>
            </>
          )}

          {activeTab === "testcases" && (
            <div className="space-y-4">
              {problem.testCases?.filter((tc) => !tc.isHidden).length === 0 ? (
                <div className="flex flex-col items-center py-16 gap-3">
                  <div className="text-4xl">🔒</div>
                  <p className="text-zinc-500 text-sm">All test cases are hidden</p>
                </div>
              ) : (
                problem.testCases
                  ?.filter((tc) => !tc.isHidden)
                  .map((tc, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border overflow-hidden"
                      style={{ background: "#161619", borderColor: "#2a2a33" }}
                    >
                      <div
                        className="flex items-center px-4 py-2 border-b"
                        style={{ borderColor: "#2a2a33", background: "#111114" }}
                      >
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                          Case #{idx + 1}
                        </span>
                      </div>
                      <div className="p-4 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-bold">
                            Input
                          </p>
                          <pre className="text-emerald-400 text-sm font-mono whitespace-pre-wrap">
                            {tc.input}
                          </pre>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 mb-1.5 uppercase tracking-wider font-bold">
                            Expected
                          </p>
                          <pre className="text-sky-400 text-sm font-mono whitespace-pre-wrap">
                            {tc.expectedOutput}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}

          {activeTab === "hints" && (
            <div className="flex flex-col items-center py-16 gap-3">
              <div className="text-4xl">💡</div>
              <p className="text-zinc-500 text-sm">No hints available for this problem</p>
            </div>
          )}
        </div>
      </div>

      {/* ─── Right Panel ─── */}
      <div className="flex-1 flex flex-col" style={{ background: "#0e0e10" }}>
        {/* Editor Toolbar */}
        <div
          className="flex items-center justify-between px-4 py-3 border-b"
          style={{ borderColor: "#1e1e24", background: "#111114" }}
        >
          <div className="flex items-center gap-3">
            {/* macOS-style dots */}
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/60"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500/60"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500/60"></div>
            </div>
            <span className="text-xs text-zinc-600 font-mono">solution</span>
            <span className="text-zinc-700 text-xs">·</span>
            <span className="text-xs font-bold text-violet-400 font-mono">
              {language}
            </span>
          </div>

          <div className="relative">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors"
              style={{
                background: "#1a1a20",
                border: "1px solid #2a2a35",
                color: "#d4d4d8",
                outline: "none",
              }}
            >
              <option value="cpp">C++</option>
              <option value="c">C</option>
              <option value="java">Java</option>
              <option value="python">Python</option>
            </select>
            <span
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none"
              style={{ fontSize: 8 }}
            >
              ▼
            </span>
          </div>
        </div>

        {/* Monaco Editor */}
        <div ref={editorContainerRef} style={{ height: "52%", minHeight: 180 }}>
          <Editor
            height="100%"
            language={language}
            value={userCode}
            onChange={setUserCode}
            theme="vs-dark"
            options={{
              automaticLayout: true,
              fontSize: 13,
              lineHeight: 22,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontLigatures: true,
              padding: { top: 16, bottom: 16 },
              renderLineHighlight: "gutter",
              cursorBlinking: "phase",
              smoothScrolling: true,
              bracketPairColorization: { enabled: true },
            }}
          />
        </div>

        {/* Action Bar */}
        <div
          className="flex items-center justify-between px-4 py-2.5 border-t border-b"
          style={{ borderColor: "#1e1e24", background: "#0c0c0e" }}
        >
          <div className="flex items-center gap-2 text-xs text-zinc-700 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-700"></span>
            <span>
              {userCode ? `${userCode.split("\n").length} lines` : "Empty file"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRun}
              disabled={isRunning}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: "rgba(234,179,8,0.08)",
                border: "1px solid rgba(234,179,8,0.35)",
                color: "#eab308",
              }}
            >
              {isRunning ? (
                <>
                  <span
                    className="w-3 h-3 rounded-full border border-zinc-600 border-t-zinc-400 animate-spin"
                  ></span>
                  Running
                </>
              ) : (
                <>
                  <svg
                    width="10"
                    height="11"
                    viewBox="0 0 10 11"
                    fill="currentColor"
                  >
                    <path d="M0 0.5L10 5.5L0 10.5V0.5Z" />
                  </svg>
                  Run
                </>
              )}
            </button>

            <button
              onClick={handleSubmit}
              disabled={isRunning}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: "rgba(139,92,246,0.12)",
                border: "1px solid rgba(139,92,246,0.45)",
                color: "#a78bfa",
                boxShadow: "0 0 16px rgba(139,92,246,0.08)",
              }}
            >
              {isRunning ? (
                <>
                  <span className="w-3 h-3 rounded-full border border-zinc-600 border-t-violet-400 animate-spin"></span>
                  Judging
                </>
              ) : (
                <>
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 11 11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5.5 9V2M2 5l3.5-3.5L9 5" />
                  </svg>
                  Submit
                </>
              )}
            </button>
          </div>
        </div>

        {/* ─── Results Panel ─── */}
        <div
          className="flex-1 overflow-hidden flex flex-col"
          style={{ background: "#0a0a0c" }}
        >
          {/* Empty state */}
          {!output && !isRunning && (
            <div className="flex flex-col items-center justify-center h-full gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                style={{
                  background: "rgba(139,92,246,0.06)",
                  border: "1px solid rgba(139,92,246,0.15)",
                }}
              >
                ⚡
              </div>
              <p className="text-zinc-600 text-xs font-mono uppercase tracking-widest">
                Run or submit to see results
              </p>
            </div>
          )}

          {/* Loading state */}
          {isRunning && (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  ></div>
                ))}
              </div>
              <p className="text-zinc-500 text-xs font-mono">
                Executing on judge...
              </p>
            </div>
          )}

          {/* Results */}
          {!isRunning && (output || testResults.length > 0) && (
            <>
              {/* Summary Banner */}
              {success !== null && (
                <div
                  className="flex items-center gap-3 px-5 py-3 border-b flex-shrink-0"
                  style={{
                    borderColor: success
                      ? "rgba(52,211,153,0.18)"
                      : "rgba(248,113,113,0.18)",
                    background: success
                      ? "rgba(52,211,153,0.03)"
                      : "rgba(248,113,113,0.03)",
                  }}
                >
                  <div
                    className="flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold"
                    style={{
                      background: success
                        ? "rgba(52,211,153,0.1)"
                        : "rgba(248,113,113,0.1)",
                      border: `1px solid ${
                        success
                          ? "rgba(52,211,153,0.3)"
                          : "rgba(248,113,113,0.3)"
                      }`,
                      color: success ? "#34d399" : "#f87171",
                    }}
                  >
                    {success ? "✓" : "✗"}
                  </div>
                  <div>
                    <p
                      className="text-sm font-bold"
                      style={{ color: success ? "#34d399" : "#f87171" }}
                    >
                      {success ? "All Tests Passed" : "Some Tests Failed"}
                    </p>
                    {testResults.length > 0 && (
                      <p className="text-xs text-zinc-600">
                        {testResults.filter((r) => r.passed).length} /{" "}
                        {testResults.length} passed
                      </p>
                    )}
                  </div>

                  {/* Dot indicators */}
                  {testResults.length > 0 && (
                    <div className="ml-auto flex items-center gap-2">
                      {testResults.map((r, i) => (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <div
                            className="w-2 h-2 rounded-full"
                            title={`Test ${i + 1}: ${r.passed ? "Passed" : "Failed"}`}
                            style={{
                              background: r.passed ? "#34d399" : "#f87171",
                              boxShadow: `0 0 5px ${
                                r.passed
                                  ? "rgba(52,211,153,0.7)"
                                  : "rgba(248,113,113,0.7)"
                              }`,
                            }}
                          ></div>
                          <span className="text-zinc-700 font-mono" style={{ fontSize: 9 }}>
                            {i + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Per-test Tabs */}
              {testResults.length > 0 && (
                <>
                  <div
                    className="flex border-b overflow-x-auto flex-shrink-0"
                    style={{
                      borderColor: "#1a1a20",
                      background: "#0c0c0e",
                      scrollbarWidth: "none",
                    }}
                  >
                    {testResults.map((r, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveResultTab(i)}
                        className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-all relative ${
                          activeResultTab === i
                            ? "text-white"
                            : "text-zinc-600 hover:text-zinc-400"
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            background: r.passed ? "#34d399" : "#f87171",
                            boxShadow: `0 0 4px ${
                              r.passed
                                ? "rgba(52,211,153,0.9)"
                                : "rgba(248,113,113,0.9)"
                            }`,
                          }}
                        ></span>
                        Case {i + 1}
                        {activeResultTab === i && (
                          <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-violet-500 rounded-t-full"></span>
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Detail Grid */}
                  {testResults[activeResultTab] && (
                    <div
                      className="flex-1 overflow-y-auto p-4"
                      style={{
                        scrollbarWidth: "thin",
                        scrollbarColor: "#2d2d35 transparent",
                      }}
                    >
                      <div className="grid grid-cols-3 gap-3 h-full">
                        {[
                          {
                            label: "Input",
                            value: testResults[activeResultTab].input,
                            color: "#a78bfa",
                            accent: "rgba(139,92,246,0.15)",
                            border: "rgba(139,92,246,0.2)",
                          },
                          {
                            label: "Expected",
                            value: testResults[activeResultTab].expected,
                            color: "#34d399",
                            accent: "rgba(52,211,153,0.08)",
                            border: "rgba(52,211,153,0.2)",
                          },
                          {
                            label: "Your Output",
                            value: testResults[activeResultTab].output,
                            color: testResults[activeResultTab].passed
                              ? "#34d399"
                              : "#f87171",
                            accent: testResults[activeResultTab].passed
                              ? "rgba(52,211,153,0.08)"
                              : "rgba(248,113,113,0.08)",
                            border: testResults[activeResultTab].passed
                              ? "rgba(52,211,153,0.2)"
                              : "rgba(248,113,113,0.2)",
                          },
                        ].map(({ label, value, color, accent, border }) => (
                          <div
                            key={label}
                            className="rounded-xl border flex flex-col overflow-hidden"
                            style={{ background: "#111114", borderColor: border }}
                          >
                            <div
                              className="px-3 py-2 border-b flex items-center justify-between"
                              style={{
                                background: accent,
                                borderColor: border,
                              }}
                            >
                              <span
                                className="text-xs font-bold uppercase tracking-wider"
                                style={{ color }}
                              >
                                {label}
                              </span>
                              <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                  background: color,
                                  boxShadow: `0 0 5px ${color}`,
                                }}
                              ></span>
                            </div>
                            <pre
                              className="flex-1 p-3 text-xs font-mono overflow-auto whitespace-pre-wrap"
                              style={{
                                color,
                                scrollbarWidth: "thin",
                                scrollbarColor: "#2d2d35 transparent",
                                minHeight: 60,
                              }}
                            >
                              {value || "(empty)"}
                            </pre>
                          </div>
                        ))}
                      </div>

                      {/* Error block */}
                      {testResults[activeResultTab].error && (
                        <div
                          className="mt-3 rounded-xl border p-4"
                          style={{
                            background: "rgba(248,113,113,0.04)",
                            borderColor: "rgba(248,113,113,0.2)",
                          }}
                        >
                          <p className="text-xs font-bold text-rose-400 mb-2 uppercase tracking-wider">
                            Runtime Error
                          </p>
                          <pre className="text-rose-300 text-xs font-mono whitespace-pre-wrap">
                            {testResults[activeResultTab].error}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Fallback raw output if no structured results */}
              {testResults.length === 0 && output && (
                <pre
                  className="flex-1 p-5 text-xs font-mono overflow-auto whitespace-pre-wrap"
                  style={{
                    color: success === false ? "#f87171" : "#a1a1aa",
                    scrollbarWidth: "thin",
                    scrollbarColor: "#2d2d35 transparent",
                  }}
                >
                  {output}
                </pre>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
