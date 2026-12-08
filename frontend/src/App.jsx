import { useEffect, useMemo, useState } from 'react';
import { api } from './api';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'classifier', label: 'Ticket classifier', icon: 'spark' },
  { id: 'insights', label: 'Model insights', icon: 'chart' },
  { id: 'history', label: 'Prediction history', icon: 'clock' },
  { id: 'guide', label: 'Project guide', icon: 'book' },
];

const CATEGORY_INFO = {
  account: { label: 'Account', description: 'Login, password and profile access', color: 'blue' },
  billing: { label: 'Billing', description: 'Payments, invoices and refunds', color: 'violet' },
  delivery: { label: 'Delivery', description: 'Shipping, tracking and parcels', color: 'teal' },
  technical: { label: 'Technical', description: 'App, website and system issues', color: 'orange' },
};

const SAMPLE_TICKETS = [
  'I was charged twice for my monthly subscription.',
  'My parcel tracking has not updated for three days.',
  'I cannot reset my password after several attempts.',
  'The mobile app closes whenever I open the help page.',
];

function Icon({ name, size = 20 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
    spark: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></>,
    chart: <><path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 5-6"/><path d="M17 7h2v2"/></>,
    clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/></>,
    book: <><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h13v17H7a2.5 2.5 0 0 0-2.5 2V5.5Z"/><path d="M4.5 5.5V22M8 7h8M8 11h8"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    check: <path d="m5 12 4.5 4.5L19 7"/>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 17v3h14v-3"/></>,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"/></>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.8-3L3 11"/><path d="M3 5v6h6M4 13a8 8 0 0 0 14.8 3L21 13"/><path d="M21 19v-6h-6"/></>,
    alert: <><path d="M12 3 2.8 20h18.4L12 3Z"/><path d="M12 9v5m0 3h.01"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    send: <><path d="m21 3-7.5 18-3.5-7-7-3.5L21 3Z"/><path d="M10 14 21 3"/></>,
  };
  return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

function Logo({ compact = false }) {
  return (
    <div className={`brand ${compact ? 'brand-compact' : ''}`}>
      <img src="/logo.svg" alt="" className="brand-logo" />
      {!compact && <div><strong>HelpdeskIQ</strong><span>SUPPORT INTELLIGENCE</span></div>}
    </div>
  );
}

function formatPercent(value) {
  return `${(Number(value || 0) * 100).toFixed(1)}%`;
}

function formatLabel(value) {
  return CATEGORY_INFO[value]?.label || value;
}

function StatCard({ label, value, detail, icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon name={icon} size={21} /></div>
      <p className="stat-label">{label}</p>
      <div className="stat-value">{value}</div>
      <p className="stat-detail">{detail}</p>
    </article>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>
      {action}
    </div>
  );
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
      {children}
    </section>
  );
}

function Badge({ category }) {
  return <span className={`category-badge category-${category}`}>{formatLabel(category)}</span>;
}

function EmptyState({ title, description, action }) {
  return <div className="empty-state"><div className="empty-icon"><Icon name="clock" size={25} /></div><strong>{title}</strong><p>{description}</p>{action}</div>;
}

function App() {
  const [page, setPage] = useState('overview');
  const [health, setHealth] = useState(null);
  const [summary, setSummary] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [ticketText, setTicketText] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [classifying, setClassifying] = useState(false);
  const [history, setHistory] = useState([]);

  async function loadWorkspace() {
    setLoading(true);
    setPageError('');
    try {
      const [healthData, summaryData, metricData] = await Promise.all([
        api.health(), api.summary(), api.metrics(),
      ]);
      setHealth(healthData);
      setSummary(summaryData);
      setMetrics(metricData);
    } catch (error) {
      setPageError(error.message || 'The dashboard could not load.');
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadWorkspace(); }, []);

  const title = NAV_ITEMS.find((item) => item.id === page)?.label || 'Overview';
  const sortedHistory = useMemo(() => history, [history]);

  async function handlePredict(event) {
    event.preventDefault();
    if (!ticketText.trim()) return;
    setClassifying(true);
    setPrediction(null);
    setPageError('');
    try {
      const result = await api.predict(ticketText.trim());
      const entry = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
        text: ticketText.trim(),
        category: result.category,
        confidence: result.confidence,
        scores: result.scores,
        needs_review: result.needs_review,
        createdAt: new Date().toISOString(),
      };
      setPrediction(entry);
      setHistory((items) => [entry, ...items]);
    } catch (error) {
      setPageError(error.message || 'Classification failed.');
    } finally {
      setClassifying(false);
    }
  }

  function exportHistory() {
    const rows = [['Created at', 'Ticket text', 'Predicted category', 'Confidence', 'Needs review']];
    sortedHistory.forEach((item) => rows.push([
      item.createdAt, item.text, item.category, item.confidence, item.needs_review,
    ]));
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'helpdeskiq-session-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  function clearHistory() {
    setHistory([]);
    setPrediction(null);
  }

  const apiReady = Boolean(health?.status === 'healthy' && health?.model_loaded);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}>
              <Icon name={item.icon} size={19} /><span>{item.label}</span>
              {item.id === 'history' && history.length > 0 && <span className="nav-count">{history.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><div className="note-mark"><Icon name="spark" size={17} /></div><strong>HelpdeskIQ</strong><p>Explore text classification using separate training and test datasets.</p><button onClick={() => setPage('guide')}>Open project guide <Icon name="arrow" size={14} /></button></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-separator">/</span><strong>{title}</strong></div>
          <div className="topbar-actions"><button className="button button-quiet" onClick={loadWorkspace}><Icon name="refresh" size={17} /> Refresh</button></div>
        </header>

        <div className="page-content">
          {pageError && <div className="alert alert-error"><Icon name="alert" size={18} /><span>{pageError}</span><button onClick={() => setPageError('')} aria-label="Dismiss error"><Icon name="close" size={16} /></button></div>}
          {!loading && health && !health.model_loaded && <div className="alert alert-warning"><Icon name="alert" size={18} /><span>The API is running, but the trained model was not found. Run <code>train_model.bat</code>, then restart the app.</span></div>}

          {page === 'overview' && (
            <>
              <PageHeading eyebrow="YOUR WORKSPACE" title="Support, made easier to understand." description="Explore how a machine-learning model can suggest a category for a support ticket." action={<button className="button button-primary" onClick={() => setPage('classifier')}><Icon name="spark" size={17} /> Try the classifier</button>} />
              {loading ? <div className="loading-panel">Loading your workspace…</div> : <>
                <div className="stat-grid">
                  <StatCard label="Training tickets" value={summary?.training_examples ?? summary?.total_examples ?? '—'} detail="Synthetic tickets used to fit the model" icon="book" tone="blue" />
                  <StatCard label="Independent test accuracy" value={formatPercent(metrics?.model_accuracy)} detail="Separate synthetic test dataset" icon="chart" tone="teal" />
                  <StatCard label="Macro F1 score" value={formatPercent(metrics?.model_macro_f1)} detail="Equal weight per category" icon="spark" tone="violet" />
                  <StatCard label="Supported categories" value={summary?.categories?.length ?? '—'} detail="Four ticket groups" icon="grid" tone="orange" />
                </div>
                <div className="content-grid overview-grid">
                  <Panel title="Training dataset" subtitle="Distribution of tickets used to fit the model" className="category-panel">
                    <div className="category-list">
                      {(summary?.categories || []).map((category) => {
                        const count = summary.category_counts[category] || 0;
                        const total = summary.total_examples || 1;
                        return <div className="category-row" key={category}><div className="category-row-top"><div><span className={`category-dot dot-${category}`} /><strong>{formatLabel(category)}</strong></div><span>{count} examples</span></div><div className="bar-track"><span className={`bar-fill fill-${category}`} style={{ width: `${(count / total) * 100}%` }} /></div><p>{CATEGORY_INFO[category]?.description}</p></div>;
                      })}
                    </div>
                  </Panel>
                  <Panel title="How HelpdeskIQ works" subtitle="A simple, explainable ML pipeline" className="workflow-panel">
                    <div className="workflow-list"><div className="workflow-step"><span>01</span><div><strong>Ticket text</strong><p>A short support request is entered.</p></div></div><div className="workflow-line" /><div className="workflow-step"><span>02</span><div><strong>TF-IDF features</strong><p>Words and phrases are converted into numeric features.</p></div></div><div className="workflow-line" /><div className="workflow-step"><span>03</span><div><strong>Logistic Regression</strong><p>The trained classifier scores the four categories.</p></div></div><div className="workflow-line" /><div className="workflow-step"><span>04</span><div><strong>Suggested category</strong><p>The highest-scoring category is shown for review.</p></div></div></div>
                    <button className="text-button" onClick={() => setPage('guide')}>Read the project guide <Icon name="arrow" size={15} /></button>
                  </Panel>
                </div>
                <div className="dataset-notice"><span className="notice-icon"><Icon name="alert" size={18} /></span><div><strong>About these results</strong><p>Both datasets contain synthetic tickets. The independent test file was not used to train the model, but these results still do not establish performance on real customer-support conversations.</p></div></div>
              </>}
            </>
          )}

          {page === 'classifier' && (
            <>
              <PageHeading title="Ticket classifier" description="Enter a fictional support request and see which category the model suggests." />
              <div className="content-grid classifier-grid">
                <Panel title="Describe the support ticket" subtitle="The model accepts up to 3,000 characters" className="classifier-panel">
                  <form onSubmit={handlePredict}>
                    <label className="field-label" htmlFor="ticket-text">Ticket description</label>
                    <textarea id="ticket-text" className="ticket-input" maxLength={3000} value={ticketText} onChange={(event) => setTicketText(event.target.value)} placeholder="Example: I was charged twice for my recent order and need help with a refund…" />
                    <div className="textarea-meta"><span>Use a clear, short description.</span><span>{ticketText.length}/3000</span></div>
                    <div className="sample-area"><span className="sample-label">TRY A SAMPLE</span><div className="sample-chips">{SAMPLE_TICKETS.map((sample) => <button key={sample} type="button" className="sample-chip" onClick={() => setTicketText(sample)}>{sample}</button>)}</div></div>
                    <button className="button button-primary classify-button" type="submit" disabled={classifying || !ticketText.trim() || !apiReady}><Icon name="spark" size={17} />{classifying ? 'Classifying…' : 'Predict category'}</button>
                    {!apiReady && <p className="inline-hint">Start the API with <code>run_app.bat</code> to use the classifier.</p>}
                  </form>
                </Panel>
                <Panel title="Prediction result" subtitle="The model's suggestion and class scores" className="result-panel">
                  {prediction ? <div className="prediction-result">
                    <div className={`result-symbol symbol-${prediction.category}`}><Icon name="check" size={22} /></div>
                    <p className="result-kicker">SUGGESTED CATEGORY</p>
                    <div className="result-category"><Badge category={prediction.category} /></div>
                    <div className="confidence-line"><span>Top category score</span><strong>{formatPercent(prediction.confidence)}</strong></div>
                    <div className="confidence-track"><span style={{ width: formatPercent(prediction.confidence) }} /></div>
                    <div className="score-list">{Object.entries(prediction.scores).sort((a, b) => b[1] - a[1]).map(([category, score]) => <div className="score-row" key={category}><span>{formatLabel(category)}</span><div className="score-track"><span className={`score-fill fill-${category}`} style={{ width: formatPercent(score) }} /></div><strong>{formatPercent(score)}</strong></div>)}</div>
                    <div className={`review-note ${prediction.needs_review ? 'review-warning' : ''}`}><strong>{prediction.needs_review ? 'Review recommended' : 'Suggested category ready for review'}</strong><p>{prediction.needs_review ? 'The top category score is below 60%. Read the ticket carefully before deciding.' : 'This is a model suggestion, not an automatic ticket assignment. Please check the ticket context.'}</p></div>
                  </div> : <EmptyState title="Your result will appear here" description="Enter a ticket description and run the classifier to see the model's suggestion." />}
                </Panel>
              </div>
              <div className="dataset-notice"><span className="notice-icon"><Icon name="alert" size={18} /></span><div><strong>Use fictional text only</strong><p>Do not enter private customer details. This prototype does not store or send tickets to an external helpdesk.</p></div></div>
            </>
          )}

          {page === 'insights' && (
            <>
              <PageHeading eyebrow="MODEL EVALUATION" title="Model insights" description="Review the saved evaluation on a separate independent test dataset." />
              {loading ? <div className="loading-panel">Loading model metrics…</div> : metrics && summary ? <>
                <div className="insight-stat-grid"><div className="insight-stat"><span>Accuracy</span><strong>{formatPercent(metrics.model_accuracy)}</strong><small>Share of correct test predictions</small></div><div className="insight-stat"><span>Macro F1</span><strong>{formatPercent(metrics.model_macro_f1)}</strong><small>Average F1 across all categories</small></div><div className="insight-stat"><span>Baseline accuracy</span><strong>{formatPercent(metrics.baseline_accuracy)}</strong><small>Most frequent category baseline</small></div><div className="insight-stat"><span>Independent test tickets</span><strong>{metrics.test_rows}</strong><small>Not used during model fitting</small></div></div>
                <div className="content-grid insight-grid">
                  <Panel title="Confusion matrix" subtitle="Rows are actual labels; columns are model predictions" className="matrix-panel">
                    {summary.confusion_matrix?.length ? <div className="matrix-wrap"><table className="matrix-table"><thead><tr><th>Actual / Predicted</th>{summary.confusion_labels.map((label) => <th key={label}>{formatLabel(label)}</th>)}</tr></thead><tbody>{summary.confusion_matrix.map((row, rowIndex) => <tr key={summary.confusion_labels[rowIndex]}><th>{formatLabel(summary.confusion_labels[rowIndex])}</th>{row.map((value, colIndex) => <td className={rowIndex === colIndex ? 'matrix-diagonal' : ''} key={`${rowIndex}-${colIndex}`}>{value}</td>)}</tr>)}</tbody></table></div> : <p className="muted-copy">Train the model to create a confusion matrix.</p>}
                  </Panel>
                  <Panel title="Classification report" subtitle="Per-category scores on the independent test set" className="report-panel">
                    <div className="report-list">{(metrics.classes || []).map((category) => { const row = metrics.classification_report?.[category] || {}; return <div className="report-row" key={category}><div className="report-category"><Badge category={category} /></div><div><span>Precision</span><strong>{formatPercent(row.precision)}</strong></div><div><span>Recall</span><strong>{formatPercent(row.recall)}</strong></div><div><span>F1</span><strong>{formatPercent(row['f1-score'])}</strong></div></div>; })}</div>
                  </Panel>
                </div>
                <div className="method-note"><strong>Evaluation setup</strong><p>{metrics.model}. {metrics.split}. The baseline predicts the most frequent class for every test example.</p></div>
                <div className="dataset-notice"><span className="notice-icon"><Icon name="alert" size={18} /></span><div><strong>Interpret results carefully</strong><p>{metrics.dataset_note} These scores describe performance on a separate synthetic benchmark, not verified real-world customer-support performance.</p></div></div>
              </> : <EmptyState title="Evaluation files are unavailable" description="Run train_model.bat to create the model and evaluation files." />}
            </>
          )}

          {page === 'history' && (
            <>
              <PageHeading eyebrow="CURRENT SESSION" title="Prediction history" description="Review and export predictions made in this browser session." action={sortedHistory.length > 0 && <div className="heading-actions"><button className="button button-secondary" onClick={exportHistory}><Icon name="download" size={17} /> Export CSV</button><button className="button button-quiet" onClick={clearHistory}><Icon name="trash" size={16} /> Clear</button></div>} />
              {sortedHistory.length === 0 ? <Panel title="No predictions yet" subtitle="Predictions will be listed here after you use the classifier."><EmptyState title="Your session is clear" description="Try a sample ticket to create your first prediction." action={<button className="button button-primary" onClick={() => setPage('classifier')}>Open classifier <Icon name="arrow" size={15} /></button>} /></Panel> : <Panel title={`${sortedHistory.length} session prediction${sortedHistory.length === 1 ? '' : 's'}`} subtitle="This history is held in the current page session and is not saved to a database."><div className="history-list">{sortedHistory.map((item) => <article className="history-item" key={item.id}><div className="history-main"><div className="history-topline"><Badge category={item.category} /><time>{new Date(item.createdAt).toLocaleString()}</time></div><p>{item.text}</p></div><div className="history-confidence"><strong>{formatPercent(item.confidence)}</strong><span>Top score</span></div></article>)}</div></Panel>}
            </>
          )}

          {page === 'guide' && (
            <>
              <PageHeading eyebrow="ABOUT THIS PROJECT" title="Project guide" description="A quick reference for what HelpdeskIQ does, how it works and how to run it." />
              <div className="guide-grid">
                <Panel title="What this project does" subtitle="A focused supervised-learning prototype"><p className="guide-copy">HelpdeskIQ reads a short ticket description and suggests one of four support categories: account, billing, delivery or technical. It uses a TF-IDF text vectorizer with a Logistic Regression classifier.</p><div className="category-guide">{Object.entries(CATEGORY_INFO).map(([key, info]) => <div className="category-guide-row" key={key}><span className={`category-dot dot-${key}`} /><div><strong>{info.label}</strong><p>{info.description}</p></div></div>)}</div></Panel>
                <Panel title="Technology used" subtitle="Tools in the current implementation"><div className="tech-list">{[['Python', 'Model training and prediction'], ['Pandas', 'Dataset loading and checks'], ['scikit-learn', 'TF-IDF and Logistic Regression'], ['FastAPI', 'Local prediction API'], ['React + Vite', 'Browser dashboard'], ['Pytest', 'Automated checks']].map(([name, desc]) => <div className="tech-row" key={name}><strong>{name}</strong><span>{desc}</span></div>)}</div></Panel>
                <Panel title="Run it on Windows" subtitle="After installing Python and Node.js"><ol className="guide-steps"><li><strong>Set up once</strong><p>Double-click <code>OPEN_SETUP.bat</code>. It keeps the setup window open, creates a Python environment, installs Python and frontend packages, then trains the model.</p></li><li><strong>Start the dashboard</strong><p>Double-click <code>run_app.bat</code>. It opens the FastAPI backend and React dashboard in separate terminal windows.</p></li><li><strong>Run tests</strong><p>Double-click <code>run_tests.bat</code> to run the Python test suite.</p></li><li><strong>Retrain the model</strong><p>Double-click <code>train_model.bat</code> after updating the practice dataset.</p></li></ol></Panel>
                <Panel title="What is not included" subtitle="Important scope boundaries"><ul className="scope-list"><li>No user login or role-based access.</li><li>No database or persistent prediction history.</li><li>No live helpdesk integration or ticket assignment.</li><li>No email, chat or customer notification features.</li><li>No production monitoring or real-world dataset evaluation.</li></ul></Panel>
              </div>
              <div className="dataset-notice"><span className="notice-icon"><Icon name="alert" size={18} /></span><div><strong>Dataset and responsible use</strong><p>The project uses 6,000 synthetic training tickets and 1,200 separately generated synthetic test tickets. Use it for learning and demonstration only. Do not enter real customer details or describe these metrics as real-customer performance.</p></div></div>
            </>
          )}
        </div>
        <footer className="app-footer"><span>HelpdeskIQ</span><span> No external ticket system connected</span></footer>
      </main>
    </div>
  );
}

export default App;
