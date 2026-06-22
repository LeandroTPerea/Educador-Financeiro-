import { useState, useEffect, useCallback } from "react";

const STEPS = ["Perfil", "Renda", "Despesas", "Objetivos"];

const initialForm = {
  nome: "", idade: "", renda: "", rendaExtra: "",
  moradia: "", alimentacao: "", transporte: "", lazer: "", dividas: "",
  poupancaAtual: "", objetivo: "", prazo: "", valorMeta: "",
};

const OBJETIVO_LABELS = {
  emergencia: "🛡️ Reserva de emergência",
  viagem: "✈️ Viagem dos sonhos",
  imovel: "🏠 Comprar imóvel",
  aposentadoria: "🌅 Aposentadoria",
  negocio: "🚀 Abrir negócio",
  educacao: "🎓 Educação",
  outro: "⭐ Outro",
};

const formatBRL = (v) =>
  Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const parseBRL = (v) => v.replace(/\D/g, "");

// ── Inputs ──────────────────────────────────────────────────────────────
function CurrencyInput({ label, name, value, onChange, placeholder }) {
  const display = value ? "R$ " + Number(value).toLocaleString("pt-BR") : "";
  return (
    <div className="field">
      <label>{label}</label>
      <input
        type="text" inputMode="numeric"
        placeholder={placeholder || "R$ 0"}
        value={display}
        onChange={(e) => onChange(name, parseBRL(e.target.value))}
      />
    </div>
  );
}
function TextInput({ label, name, value, onChange, placeholder, type = "text" }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input type={type} placeholder={placeholder} value={value}
        onChange={(e) => onChange(name, e.target.value)} />
    </div>
  );
}
function SelectInput({ label, name, value, onChange, options }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(name, e.target.value)}>
        <option value="">Selecione...</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ── Steps ────────────────────────────────────────────────────────────────
function StepPerfil({ form, update }) {
  return (
    <div className="step-fields">
      <TextInput label="Seu nome" name="nome" value={form.nome} onChange={update} placeholder="Ex: Maria Silva" />
      <TextInput label="Idade" name="idade" value={form.idade} onChange={update} placeholder="Ex: 32" type="number" />
    </div>
  );
}
function StepRenda({ form, update }) {
  return (
    <div className="step-fields">
      <CurrencyInput label="Renda mensal principal (líquida)" name="renda" value={form.renda} onChange={update} />
      <CurrencyInput label="Renda extra (freelances, aluguéis etc.)" name="rendaExtra" value={form.rendaExtra} onChange={update} />
      <CurrencyInput label="Quanto poupa atualmente por mês?" name="poupancaAtual" value={form.poupancaAtual} onChange={update} />
    </div>
  );
}
function StepDespesas({ form, update }) {
  return (
    <div className="step-fields">
      <CurrencyInput label="Moradia (aluguel/financiamento)" name="moradia" value={form.moradia} onChange={update} />
      <CurrencyInput label="Alimentação" name="alimentacao" value={form.alimentacao} onChange={update} />
      <CurrencyInput label="Transporte" name="transporte" value={form.transporte} onChange={update} />
      <CurrencyInput label="Lazer e entretenimento" name="lazer" value={form.lazer} onChange={update} />
      <CurrencyInput label="Dívidas / parcelas" name="dividas" value={form.dividas} onChange={update} />
    </div>
  );
}
function StepObjetivos({ form, update }) {
  const objetivos = [
    { value: "emergencia", label: "🛡️ Reserva de emergência" },
    { value: "viagem", label: "✈️ Viagem dos sonhos" },
    { value: "imovel", label: "🏠 Comprar imóvel" },
    { value: "aposentadoria", label: "🌅 Aposentadoria antecipada" },
    { value: "negocio", label: "🚀 Abrir um negócio" },
    { value: "educacao", label: "🎓 Educação / especialização" },
    { value: "outro", label: "⭐ Outro objetivo" },
  ];
  const prazos = [
    { value: "6", label: "6 meses" }, { value: "12", label: "1 ano" },
    { value: "24", label: "2 anos" }, { value: "60", label: "5 anos" },
    { value: "120", label: "10 anos" },
  ];
  return (
    <div className="step-fields">
      <SelectInput label="Qual seu principal objetivo financeiro?" name="objetivo" value={form.objetivo} onChange={update} options={objetivos} />
      <CurrencyInput label="Valor da meta (R$)" name="valorMeta" value={form.valorMeta} onChange={update} />
      <SelectInput label="Em quanto tempo quer alcançar?" name="prazo" value={form.prazo} onChange={update} options={prazos} />
    </div>
  );
}

// ── Calculos ─────────────────────────────────────────────────────────────
function calcMetrics(form) {
  const rendaTotal = Number(form.renda || 0) + Number(form.rendaExtra || 0);
  const totalDespesas = [form.moradia, form.alimentacao, form.transporte, form.lazer, form.dividas]
    .reduce((a, b) => a + Number(b || 0), 0);
  const saldo = rendaTotal - totalDespesas;
  const taxaPoupanca = rendaTotal > 0 ? ((Number(form.poupancaAtual || 0) / rendaTotal) * 100).toFixed(1) : 0;
  return { rendaTotal, totalDespesas, saldo, taxaPoupanca };
}

// ── Histórico ─────────────────────────────────────────────────────────────
function HistoryPage({ history, onBack, onRerun, onDelete, dark }) {
  if (history.length === 0) {
    return (
      <div className="card">
        <div className="page-header">
          <button className="icon-btn" onClick={onBack}>← Voltar</button>
          <h2>Histórico</h2>
          <span />
        </div>
        <div className="empty-state">
          <span className="empty-icon">📂</span>
          <p>Nenhuma simulação ainda.</p>
          <p className="empty-sub">Complete uma análise para ver o histórico aqui.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="card">
      <div className="page-header">
        <button className="icon-btn" onClick={onBack}>← Voltar</button>
        <h2>Histórico ({history.length})</h2>
        <span />
      </div>
      <div className="history-list">
        {history.map((item, i) => {
          const m = calcMetrics(item.form);
          return (
            <div key={item.id} className="history-item">
              <div className="hi-top">
                <div>
                  <span className="hi-name">{item.form.nome || "Simulação"}</span>
                  <span className="hi-date">{new Date(item.date).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                <span className="hi-obj">{OBJETIVO_LABELS[item.form.objetivo] || "—"}</span>
              </div>
              <div className="hi-metrics">
                <div className="hi-metric">
                  <span>Renda</span>
                  <b className="green">{formatBRL(m.rendaTotal)}</b>
                </div>
                <div className="hi-metric">
                  <span>Saldo</span>
                  <b className={m.saldo >= 0 ? "green" : "red"}>{formatBRL(m.saldo)}</b>
                </div>
                <div className="hi-metric">
                  <span>Poupança</span>
                  <b className={m.taxaPoupanca >= 20 ? "green" : m.taxaPoupanca >= 10 ? "yellow" : "red"}>{m.taxaPoupanca}%</b>
                </div>
              </div>
              <div className="hi-actions">
                <button className="btn-sm-primary" onClick={() => onRerun(item)}>Ver resultado</button>
                <button className="btn-sm-danger" onClick={() => onDelete(item.id)}>Excluir</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Resultado ─────────────────────────────────────────────────────────────
function ResultPanel({ form, result, onReset, onViewHistory }) {
  const m = calcMetrics(form);
  return (
    <div className="result-panel">
      <div className="result-header">
        <h2>Diagnóstico de {form.nome || "você"}</h2>
        <p className="result-subtitle">Análise personalizada gerada por IA</p>
      </div>

      <div className="metrics-grid">
        <div className="metric">
          <span className="metric-label">Renda total</span>
          <span className="metric-value green">{formatBRL(m.rendaTotal)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Total de despesas</span>
          <span className="metric-value red">{formatBRL(m.totalDespesas)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Saldo mensal</span>
          <span className={`metric-value ${m.saldo >= 0 ? "green" : "red"}`}>{formatBRL(m.saldo)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Taxa de poupança</span>
          <span className={`metric-value ${m.taxaPoupanca >= 20 ? "green" : m.taxaPoupanca >= 10 ? "yellow" : "red"}`}>
            {m.taxaPoupanca}%
          </span>
        </div>
      </div>

      {result && (
        <div className="ai-analysis">
          <div className="ai-badge">✨ Análise da IA</div>
          <div className="analysis-text">
            {result.split("\n").map((line, i) =>
              line.trim() ? <p key={i}>{line}</p> : <br key={i} />
            )}
          </div>
        </div>
      )}

      <div className="result-actions">
        <button className="btn-secondary" onClick={onViewHistory}>📂 Ver histórico</button>
        <button className="btn-primary" onClick={onReset}>🔄 Nova simulação</button>
      </div>
    </div>
  );
}

// ── App Principal ─────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("edu-fin-dark") === "true"; } catch { return false; }
  });
  const [page, setPage] = useState("form"); // "form" | "result" | "history"
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => {
    try { const s = localStorage.getItem("edu-fin-form"); return s ? JSON.parse(s) : initialForm; }
    catch { return initialForm; }
  });
  const [history, setHistory] = useState(() => {
    try { const s = localStorage.getItem("edu-fin-history"); return s ? JSON.parse(s) : []; }
    catch { return []; }
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    try { localStorage.setItem("edu-fin-dark", dark); } catch {}
  }, [dark]);
  useEffect(() => {
    try { localStorage.setItem("edu-fin-form", JSON.stringify(form)); } catch {}
  }, [form]);
  useEffect(() => {
    try { localStorage.setItem("edu-fin-history", JSON.stringify(history)); } catch {}
  }, [history]);

  const update = useCallback((name, value) => setForm((f) => ({ ...f, [name]: value })), []);

  const canNext = () => {
    if (step === 0) return form.nome.trim() && form.idade;
    if (step === 1) return form.renda;
    if (step === 2) return form.moradia || form.alimentacao;
    if (step === 3) return form.objetivo && form.valorMeta;
    return true;
  };

  const analyze = async () => {
    setLoading(true);
    setError(null);
    const m = calcMetrics(form);
    const prompt = `Você é um educador financeiro especialista no mercado brasileiro. Analise os dados e forneça um diagnóstico honesto e personalizado em português.

DADOS DO USUÁRIO:
- Nome: ${form.nome || "Usuário"}, Idade: ${form.idade} anos
- Renda mensal total: ${formatBRL(m.rendaTotal)}
- Despesas: Moradia ${formatBRL(form.moradia)}, Alimentação ${formatBRL(form.alimentacao)}, Transporte ${formatBRL(form.transporte)}, Lazer ${formatBRL(form.lazer)}, Dívidas ${formatBRL(form.dividas)}
- Saldo mensal: ${formatBRL(m.saldo)}
- Poupança atual/mês: ${formatBRL(form.poupancaAtual)}
- Objetivo: ${form.objetivo} | Meta: ${formatBRL(form.valorMeta)} em ${form.prazo} meses

Estruture assim (use os emojis como títulos):
🔍 DIAGNÓSTICO: Avaliação direta da saúde financeira (3-4 frases).
💡 RECOMENDAÇÕES: 3 ações práticas e específicas usando os números reais.
📅 PLANO PARA A META: Calcule viabilidade e valor mensal necessário. Seja realista.
⚠️ PONTOS DE ATENÇÃO: Riscos ou desequilíbrios identificados.
✅ PRÓXIMOS PASSOS: 2-3 ações para esta semana.

Use linguagem simples, seja direto e mencione o nome ${form.nome || "da pessoa"} quando adequado.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!response.ok) throw new Error("Erro na API");
      const data = await response.json();
      const text = data.content?.map((b) => b.text || "").join("\n") || "Sem resposta.";
      setResult(text);
      // salva no histórico
      const entry = { id: Date.now(), date: new Date().toISOString(), form: { ...form }, result: text };
      setHistory((h) => [entry, ...h].slice(0, 20));
      setPage("result");
    } catch (err) {
      setError("Não foi possível conectar à IA. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm(initialForm);
    setStep(0);
    setResult(null);
    setError(null);
    setPage("form");
    try { localStorage.removeItem("edu-fin-form"); } catch {}
  };

  const handleRerun = (item) => {
    setForm(item.form);
    setResult(item.result);
    setPage("result");
  };

  const handleDeleteHistory = (id) => {
    setHistory((h) => h.filter((item) => item.id !== id));
  };

  const progressPct = ((step + 1) / STEPS.length) * 100;

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #F0F2F5; --surface: #FFFFFF; --border: #DDE1E8;
          --text: #111827; --muted: #6B7280;
          --accent: #2563EB; --accent-bg: #EFF6FF;
          --green: #16A34A; --red: #DC2626; --yellow: #D97706;
          --shadow: 0 4px 24px rgba(0,0,0,0.07);
        }
        .dark {
          --bg: #0D0F18; --surface: #161929; --border: #252840;
          --text: #F1F5F9; --muted: #8B95A8;
          --accent: #4F8EF7; --accent-bg: #1a2340;
          --shadow: 0 4px 24px rgba(0,0,0,0.45);
        }
        body { font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; transition: background .3s, color .3s; }

        /* Layout */
        .app { min-height: 100vh; display: flex; flex-direction: column; }
        header {
          background: var(--surface); border-bottom: 1px solid var(--border);
          padding: 14px 20px; display: flex; align-items: center;
          justify-content: space-between; position: sticky; top: 0; z-index: 10;
          box-shadow: var(--shadow);
        }
        .logo { display: flex; align-items: center; gap: 10px; }
        .logo-emoji { font-size: 22px; }
        .logo-name { font-size: 17px; font-weight: 800; letter-spacing: -.4px; }
        .logo-tag { font-size: 10px; color: var(--muted); font-weight: 400; display: block; margin-top: -1px; }
        .header-right { display: flex; gap: 8px; align-items: center; }
        .hist-btn {
          background: none; border: 1.5px solid var(--border); border-radius: 8px;
          padding: 7px 12px; font-size: 13px; color: var(--text); cursor: pointer;
          font-weight: 500; transition: border-color .2s;
        }
        .hist-btn:hover { border-color: var(--accent); color: var(--accent); }
        .hist-count {
          background: var(--accent); color: white; border-radius: 10px;
          padding: 1px 6px; font-size: 11px; font-weight: 700; margin-left: 4px;
        }
        .theme-btn {
          background: var(--accent-bg); border: none; border-radius: 8px;
          padding: 8px 12px; color: var(--accent); font-size: 13px;
          cursor: pointer; font-weight: 600; transition: opacity .2s;
        }
        .theme-btn:hover { opacity: .8; }

        main { flex: 1; display: flex; align-items: flex-start; justify-content: center; padding: 28px 16px 48px; }
        .card {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 18px; width: 100%; max-width: 580px;
          box-shadow: var(--shadow); overflow: hidden;
        }

        /* Progress */
        .progress-bar { height: 3px; background: var(--border); }
        .progress-fill { height: 100%; background: var(--accent); transition: width .4s ease; }

        /* Step nav */
        .step-nav { display: flex; padding: 18px 20px 0; gap: 4px; }
        .step-dot {
          flex: 1; text-align: center; font-size: 11px; font-weight: 600;
          color: var(--muted); padding-bottom: 10px; border-bottom: 2px solid var(--border);
          transition: all .3s; cursor: default;
        }
        .step-dot.active { color: var(--accent); border-color: var(--accent); }
        .step-dot.done { color: var(--green); border-color: var(--green); }

        /* Step body */
        .step-body { padding: 24px 20px 8px; }
        .step-title { font-size: 21px; font-weight: 800; margin-bottom: 4px; }
        .step-desc { color: var(--muted); font-size: 13px; margin-bottom: 22px; line-height: 1.5; }
        .step-fields { display: flex; flex-direction: column; gap: 14px; }
        .field { display: flex; flex-direction: column; gap: 5px; }
        .field label { font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: .6px; }
        .field input, .field select {
          background: var(--bg); border: 1.5px solid var(--border);
          border-radius: 10px; padding: 11px 14px; font-size: 15px;
          color: var(--text); outline: none; transition: border-color .2s; width: 100%;
        }
        .field input:focus, .field select:focus { border-color: var(--accent); }
        .field select option { background: var(--surface); }

        /* Nav buttons */
        .nav-btns { display: flex; gap: 10px; padding: 16px 20px 22px; }
        .btn-primary {
          flex: 1; background: var(--accent); color: white; border: none;
          border-radius: 10px; padding: 13px; font-size: 15px; font-weight: 700;
          cursor: pointer; transition: opacity .2s, transform .1s;
        }
        .btn-primary:disabled { opacity: .35; cursor: not-allowed; }
        .btn-primary:not(:disabled):hover { opacity: .9; }
        .btn-primary:not(:disabled):active { transform: scale(.98); }
        .btn-secondary {
          background: var(--accent-bg); color: var(--accent); border: none;
          border-radius: 10px; padding: 13px 18px; font-size: 14px; font-weight: 700;
          cursor: pointer; transition: opacity .2s; white-space: nowrap;
        }
        .btn-secondary:hover { opacity: .8; }

        /* Loading */
        .loading-state { text-align: center; padding: 48px 24px; }
        .spinner {
          width: 44px; height: 44px; border: 3px solid var(--border);
          border-top-color: var(--accent); border-radius: 50%;
          animation: spin .7s linear infinite; margin: 0 auto 16px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .loading-text { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
        .loading-sub { color: var(--muted); font-size: 13px; }

        /* Error */
        .error-box {
          margin: 0 20px 16px; background: #fef2f2; border: 1px solid #fca5a5;
          border-radius: 10px; padding: 12px 14px; font-size: 13px; color: #b91c1c;
        }
        .dark .error-box { background: #2d1010; border-color: #7f1d1d; color: #fca5a5; }

        /* Result */
        .result-panel { padding: 24px 20px 20px; }
        .result-header { margin-bottom: 20px; }
        .result-header h2 { font-size: 21px; font-weight: 800; }
        .result-subtitle { color: var(--muted); font-size: 13px; margin-top: 3px; }
        .metrics-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; }
        .metric { background: var(--bg); border: 1px solid var(--border); border-radius: 12px; padding: 13px; }
        .metric-label { display: block; font-size: 10px; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: .5px; margin-bottom: 4px; }
        .metric-value { font-size: 16px; font-weight: 800; }
        .green { color: var(--green); }
        .red { color: var(--red); }
        .yellow { color: var(--yellow); }
        .ai-badge {
          display: inline-block; background: linear-gradient(135deg, #6366f1, #2563eb);
          color: white; font-size: 11px; font-weight: 700; padding: 3px 10px;
          border-radius: 20px; margin-bottom: 12px; letter-spacing: .4px;
        }
        .ai-analysis {
          background: var(--accent-bg); border: 1px solid var(--border);
          border-radius: 12px; padding: 18px; margin-bottom: 18px;
        }
        .analysis-text p { font-size: 14px; line-height: 1.75; color: var(--text); margin-bottom: 6px; }
        .analysis-text p:last-child { margin-bottom: 0; }
        .result-actions { display: flex; gap: 10px; }
        .result-actions .btn-primary { flex: 1; }
        .result-actions .btn-secondary { flex: 1; }

        /* History page */
        .page-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 18px 20px; border-bottom: 1px solid var(--border);
        }
        .page-header h2 { font-size: 17px; font-weight: 800; }
        .icon-btn {
          background: none; border: none; font-size: 14px; font-weight: 600;
          color: var(--accent); cursor: pointer; padding: 4px 8px;
        }
        .empty-state { text-align: center; padding: 48px 24px; }
        .empty-icon { font-size: 40px; display: block; margin-bottom: 14px; }
        .empty-state p { font-size: 15px; font-weight: 600; margin-bottom: 6px; }
        .empty-sub { color: var(--muted); font-size: 13px; }
        .history-list { padding: 12px; display: flex; flex-direction: column; gap: 10px; max-height: 70vh; overflow-y: auto; }
        .history-item {
          background: var(--bg); border: 1px solid var(--border);
          border-radius: 12px; padding: 14px;
        }
        .hi-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 12px; gap: 8px; }
        .hi-name { display: block; font-size: 15px; font-weight: 700; }
        .hi-date { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; }
        .hi-obj { font-size: 12px; font-weight: 600; color: var(--accent); background: var(--accent-bg); padding: 3px 8px; border-radius: 8px; white-space: nowrap; }
        .hi-metrics { display: flex; gap: 12px; margin-bottom: 12px; }
        .hi-metric { flex: 1; text-align: center; }
        .hi-metric span { display: block; font-size: 10px; color: var(--muted); font-weight: 600; text-transform: uppercase; margin-bottom: 2px; }
        .hi-metric b { font-size: 13px; }
        .hi-actions { display: flex; gap: 8px; }
        .btn-sm-primary {
          flex: 1; background: var(--accent); color: white; border: none;
          border-radius: 8px; padding: 9px; font-size: 13px; font-weight: 700; cursor: pointer;
        }
        .btn-sm-danger {
          background: none; border: 1.5px solid var(--border); color: var(--red);
          border-radius: 8px; padding: 9px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
        }

        @media (max-width: 480px) {
          .metrics-grid { grid-template-columns: 1fr; }
          .hi-metrics { gap: 8px; }
          .logo-tag { display: none; }
        }
      `}</style>

      <div className={`app ${dark ? "dark" : ""}`}>
        <header>
          <div className="logo">
            <span className="logo-emoji">📊</span>
            <div>
              <span className="logo-name">FinEduca IA</span>
              <span className="logo-tag">Educador Financeiro Inteligente</span>
            </div>
          </div>
          <div className="header-right">
            <button className="hist-btn" onClick={() => setPage("history")}>
              📂 Histórico {history.length > 0 && <span className="hist-count">{history.length}</span>}
            </button>
            <button className="theme-btn" onClick={() => setDark((d) => !d)}>
              {dark ? "☀️" : "🌙"}
            </button>
          </div>
        </header>

        <main>
          {/* HISTÓRICO */}
          {page === "history" && (
            <HistoryPage
              history={history}
              dark={dark}
              onBack={() => setPage(result ? "result" : "form")}
              onRerun={handleRerun}
              onDelete={handleDeleteHistory}
            />
          )}

          {/* RESULTADO */}
          {page === "result" && (
            <div className="card">
              <ResultPanel
                form={form}
                result={result}
                onReset={reset}
                onViewHistory={() => setPage("history")}
              />
            </div>
          )}

          {/* FORMULÁRIO */}
          {page === "form" && (
            <div className="card">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
              </div>
              <div className="step-nav">
                {STEPS.map((s, i) => (
                  <div key={s} className={`step-dot ${i === step ? "active" : i < step ? "done" : ""}`}>
                    {i < step ? "✓" : `${i + 1}.`} {s}
                  </div>
                ))}
              </div>

              {loading ? (
                <div className="loading-state">
                  <div className="spinner" />
                  <p className="loading-text">Analisando suas finanças...</p>
                  <p className="loading-sub">A IA está gerando seu diagnóstico personalizado</p>
                </div>
              ) : (
                <>
                  <div className="step-body">
                    {step === 0 && (<><h2 className="step-title">Olá! Vamos começar 👋</h2><p className="step-desc">Conte um pouco sobre você para personalizar sua análise.</p><StepPerfil form={form} update={update} /></>)}
                    {step === 1 && (<><h2 className="step-title">Sua renda 💰</h2><p className="step-desc">Informe seus ganhos mensais. Os dados ficam apenas no seu navegador.</p><StepRenda form={form} update={update} /></>)}
                    {step === 2 && (<><h2 className="step-title">Suas despesas 📋</h2><p className="step-desc">Estime seus gastos mensais. Não precisa ser exato.</p><StepDespesas form={form} update={update} /></>)}
                    {step === 3 && (<><h2 className="step-title">Seus objetivos 🎯</h2><p className="step-desc">O que você quer conquistar? Isso orienta as recomendações da IA.</p><StepObjetivos form={form} update={update} /></>)}
                  </div>

                  {error && <div className="error-box">⚠️ {error}</div>}

                  <div className="nav-btns">
                    {step > 0 && (
                      <button className="btn-secondary" onClick={() => setStep((s) => s - 1)}>← Voltar</button>
                    )}
                    {step < STEPS.length - 1 ? (
                      <button className="btn-primary" disabled={!canNext()} onClick={() => setStep((s) => s + 1)}>
                        Continuar →
                      </button>
                    ) : (
                      <button className="btn-primary" disabled={!canNext()} onClick={analyze}>
                        ✨ Gerar diagnóstico com IA
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </>
  );
}
