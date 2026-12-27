import { useEffect, useMemo, useState } from "react";
import {
  BookOpen, BrainCircuit, ChartNoAxesCombined, GraduationCap, LayoutDashboard,
  Library, MessageCircle, Plus, Search, Sparkles, Trash2, CheckCircle2,
  AlertCircle, LoaderCircle, Menu, X, ChevronRight, BookMarked
} from "lucide-react";
import { api, type VocabularyItem } from "./api";

type Section = "dashboard" | "vocabulary" | "grammar" | "tests" | "speaking";

const navItems: { id: Section; label: string; icon: typeof LayoutDashboard; soon?: boolean }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "vocabulary", label: "Vocabulary", icon: BookOpen },
  { id: "grammar", label: "Grammar", icon: BrainCircuit, soon: true },
  { id: "tests", label: "Daily tests", icon: GraduationCap, soon: true },
  { id: "speaking", label: "Speaking", icon: MessageCircle, soon: true },
];

function App() {
  const [section, setSection] = useState<Section>("dashboard");
  const [words, setWords] = useState<VocabularyItem[]>([]);
  const [total, setTotal] = useState(0);
  const [wordInput, setWordInput] = useState("");
  const [search, setSearch] = useState("");
  const [explanation, setExplanation] = useState("");
  const [explainedWord, setExplainedWord] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [dbStatus, setDbStatus] = useState<"ok" | "error" | "checking">("checking");
  const [mobileOpen, setMobileOpen] = useState(false);

  async function loadData(term = search) {
    try {
      const [list, dashboard, health] = await Promise.all([
        api.words(term), api.dashboard(), api.health()
      ]);
      setWords(list);
      setTotal(dashboard.total_words);
      setDbStatus(health.mongodb === "ok" ? "ok" : "error");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not connect to the backend.");
      setDbStatus("error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadData(""); }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadData(search); }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  async function handleExplain(e: React.FormEvent) {
    e.preventDefault();
    const clean = wordInput.trim();
    if (!clean) return;
    setBusy(true); setError(""); setNotice(""); setExplanation(""); setExplainedWord("");
    try {
      const result = await api.explain(clean);
      setExplanation(result.explanation);
      setExplainedWord(result.word);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate an explanation.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSave() {
    if (!explainedWord || !explanation) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await api.save(explainedWord, explanation);
      setNotice(`“${explainedWord}” saved to your vocabulary.`);
      await loadData(search);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this word.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string, word: string) {
    if (!window.confirm(`Delete “${word}” from your vocabulary?`)) return;
    try {
      await api.remove(id);
      setNotice(`“${word}” deleted.`);
      await loadData(search);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete this word.");
    }
  }

  const recent = useMemo(() => words.slice(0, 5), [words]);

  function chooseSection(id: Section) {
    setSection(id);
    setMobileOpen(false);
    setError("");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={21} /></div>
          <div><strong>Lingua</strong><span>YOUR AI ENGLISH TEACHER</span></div>
          <button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>
        <div className="workspace-label">LEARNING SPACE</div>
        <nav className="nav-list">
          {navItems.map(item => {
            const Icon = item.icon;
            return <button key={item.id} className={`nav-item ${section === item.id ? "active" : ""}`} onClick={() => chooseSection(item.id)}>
              <Icon size={18}/><span>{item.label}</span>{item.soon && <span className="soon">SOON</span>}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="local-card">
            <div className="local-icon"><BrainCircuit size={17}/></div>
            <div><strong>Private learning</strong><span>Runs on your computer</span></div>
          </div>
          <div className="profile"><div className="avatar">E</div><div><strong>English learner</strong><span>Personal workspace</span></div></div>
        </div>
      </aside>

      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu"/>}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
          <div className="breadcrumb">Learning space <ChevronRight size={14}/> <strong>{navItems.find(x => x.id === section)?.label}</strong></div>
          <div className={`connection ${dbStatus}`}><span className="status-dot"/>{dbStatus === "ok" ? "Local services connected" : dbStatus === "error" ? "Connection issue" : "Checking services"}</div>
        </header>

        <div className="content">
          {error && <div className="alert error"><AlertCircle size={17}/><span>{error}</span><button onClick={() => setError("")}>Dismiss</button></div>}
          {notice && <div className="alert success"><CheckCircle2 size={17}/><span>{notice}</span><button onClick={() => setNotice("")}>Dismiss</button></div>}

          {section === "dashboard" && <>
            <div className="page-heading">
              <div><div className="eyebrow">YOUR LEARNING OVERVIEW</div><h1>Good to see you.</h1><p>Build your English skills one step at a time.</p></div>
              <button className="primary-btn" onClick={() => chooseSection("vocabulary")}><Plus size={17}/> Add vocabulary</button>
            </div>
            <section className="welcome-banner">
              <div className="banner-copy"><div className="banner-tag"><Sparkles size={13}/> YOUR PERSONAL AI TEACHER</div><h2>Make every new word<br/>a step forward.</h2><p>Ask your local AI teacher to explain vocabulary, save what you learn, and review it whenever you're ready.</p><button className="banner-btn" onClick={() => chooseSection("vocabulary")}>Explore vocabulary <ChevronRight size={16}/></button></div>
              <div className="banner-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="book-illustration"><BookOpen size={76} strokeWidth={1.2}/><Sparkles className="book-spark" size={25}/></div><div className="floating-word word-one">curiosity</div><div className="floating-word word-two">fluency</div><div className="floating-word word-three">progress</div></div>
            </section>
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-icon purple"><BookMarked size={19}/></div><span>Saved vocabulary</span><strong>{loading ? "—" : total}</strong><small>Words in your collection</small></div>
              <div className="stat-card"><div className="stat-icon green"><ChartNoAxesCombined size={19}/></div><span>Learning activity</span><strong>{total > 0 ? "Started" : "Ready"}</strong><small>Your learning journey</small></div>
              <div className="stat-card"><div className="stat-icon orange"><BrainCircuit size={19}/></div><span>AI teacher</span><strong>{dbStatus === "ok" ? "Online" : "Check"}</strong><small>Powered by your local model</small></div>
            </div>
            <section className="panel recent-panel">
              <div className="panel-heading"><div><h3>Recently saved words</h3><p>Your latest vocabulary additions</p></div><button className="text-btn" onClick={() => chooseSection("vocabulary")}>View all <ChevronRight size={15}/></button></div>
              {recent.length ? <div className="recent-list">{recent.map(item => <button className="recent-row" key={item.id} onClick={() => {setSection("vocabulary"); setSearch(item.word);}}><div className="word-icon"><BookOpen size={17}/></div><div className="recent-word"><strong>{item.word}</strong><span>{item.explanation.slice(0, 90)}{item.explanation.length > 90 ? "…" : ""}</span></div><ChevronRight size={17}/></button>)}</div> : <div className="empty-state"><Library size={27}/><strong>Your vocabulary collection is waiting</strong><span>Save your first word to see it here.</span><button className="secondary-btn" onClick={() => chooseSection("vocabulary")}>Add your first word</button></div>}
            </section>
          </>}

          {section === "vocabulary" && <>
            <div className="page-heading"><div><div className="eyebrow">BUILD YOUR WORD BANK</div><h1>Vocabulary</h1><p>Explore new words and keep the explanations you want to remember.</p></div><div className="count-pill"><BookOpen size={16}/>{total} saved</div></div>
            <div className="vocab-layout">
              <section className="panel explain-panel">
                <div className="panel-heading"><div><h3>Ask your AI teacher</h3><p>Enter an English word to get a clear explanation.</p></div><div className="ai-chip"><span/> AI READY</div></div>
                <form onSubmit={handleExplain}>
                  <label htmlFor="word">English word</label>
                  <div className="word-input-wrap"><input id="word" value={wordInput} onChange={e => setWordInput(e.target.value)} placeholder="e.g. competent" maxLength={80}/><button className="primary-btn" disabled={busy || !wordInput.trim()}>{busy ? <LoaderCircle className="spin" size={17}/> : <Sparkles size={17}/>} Explain</button></div>
                </form>
                {busy && <div className="loading-box"><LoaderCircle className="spin" size={22}/><div><strong>Your teacher is thinking…</strong><span>Generating examples and useful collocations.</span></div></div>}
                {explanation && !busy && <div className="explanation-result"><div className="result-top"><div><div className="eyebrow">YOUR WORD EXPLANATION</div><h2>{explainedWord}</h2></div><span className="generated-label"><CheckCircle2 size={14}/> Generated</span></div><div className="markdown-text">{explanation}</div><div className="result-actions"><button className="primary-btn" onClick={handleSave} disabled={busy}><Plus size={17}/> Save to vocabulary</button><button className="secondary-btn" onClick={() => {setExplanation("");setExplainedWord("");}}>Clear</button></div></div>}
                {!explanation && !busy && <div className="prompt-empty"><div className="prompt-icon"><Sparkles size={21}/></div><strong>What word would you like to learn?</strong><span>Your AI teacher will explain its meaning, pronunciation, examples, collocations, and synonyms.</span></div>}
              </section>
              <section className="panel saved-panel">
                <div className="panel-heading"><div><h3>Your word bank</h3><p>Words saved in MongoDB</p></div><span className="saved-count">{total}</span></div>
                <div className="search-wrap"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search your words…"/></div>
                {loading ? <div className="small-loading"><LoaderCircle className="spin" size={20}/> Loading vocabulary…</div> : words.length ? <div className="saved-list">{words.map(item => <div className="saved-item" key={item.id}><div className="saved-word-icon"><BookOpen size={16}/></div><div className="saved-word-copy"><strong>{item.word}</strong><span>{item.explanation.slice(0, 72)}{item.explanation.length > 72 ? "…" : ""}</span></div><button className="delete-btn" title={`Delete ${item.word}`} onClick={() => void handleDelete(item.id, item.word)}><Trash2 size={16}/></button></div>)}</div> : <div className="empty-compact"><BookMarked size={25}/><strong>No words found</strong><span>Try another search or explain a new word.</span></div>}
              </section>
            </div>
          </>}

          {["grammar", "tests", "speaking"].includes(section) && <section className="coming-soon panel"><div className="coming-icon"><Sparkles size={25}/></div><div className="eyebrow">COMING IN A FUTURE VERSION</div><h1>{navItems.find(x => x.id === section)?.label}</h1><p>This section is planned. The first version focuses on vocabulary, Ollama integration, and saving your learning data.</p><button className="primary-btn" onClick={() => chooseSection("vocabulary")}>Go to vocabulary <ChevronRight size={16}/></button></section>}
          <footer className="footer"><span>Lingua · Local AI English Teacher</span><span>Private by design · Runs on your computer</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
