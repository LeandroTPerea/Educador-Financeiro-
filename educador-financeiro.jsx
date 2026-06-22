import { useState, useEffect, useCallback } from "react";

const STEPS = ["Perfil", "Renda", "Despesas", "Objetivos"];

const initialForm = {
  nome: "",
  idade: "",
  renda: "",
  rendaExtra: "",
  moradia: "",
  alimentacao: "",
  transporte: "",
  lazer: "",
  dividas: "",
  poupancaAtual: "",
  objetivo: "",
  prazo: "",
  valorMeta: "",
};

const formatBRL = (v) =>
  v === "" ? "" : Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const parseBRL = (v) => v.replace(/\D/g, "");

function CurrencyInput({ label, name, value, onChange, placeholder }) {
  const display = value ? "R$ " + Number(value).toLocaleString("pt-BR") : "";
  return (
    <div className="field">
      <label>{label}</label>
      <input
        type="text"
        inputMode="numeric"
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
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
      />
    </div>
  );
}

function SelectInput({ label, name, value, onChange, options }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(name, e.target.value)}>
        <option value="">Selecione...</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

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
    { value: "6", label: "6 meses" },
    { value: "12", label: "1 ano" },
    { value: "24", label: "2 anos" },
    { value: "60", label: "5 anos" },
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

function AnalysisCard({ icon, title, content, color }) {
  return (
    <div className="analysis-card" style={{ borderLeftColor: color }}>
      <div className="card-header">
        <span className="card-icon">{icon}</span>
        <h3>{title}</h3>
      </div>
      <p>{content}</p>
    </div>
  );
}

function ResultPanel({ form, result, onReset }) {
  const totalDespesas =
    [form.moradia, form.alimentacao, form.transporte, form.lazer, form.dividas]
      .reduce((a, b) => a + Number(b || 0), 0);
  const rendaTotal = Number(form.renda || 0) + Number(form.rendaExtra || 0);
  const saldo = rendaTotal - totalDespesas;
  const taxaPoupanca = rendaTotal > 0 ? ((Number(form.poupancaAtual || 0) / rendaTotal) * 100).toFixed(1) : 0;

  const sections = result ? result.split(/\n(?=[🔍💡📅⚠️✅])/) : [];

  return (
    <div className="result-panel">
      <div className="result-header">
        <h2>Diagnóstico de {form.nome || "você"}</h2>
        <p className="result-subtitle">Análise personalizada gerada por IA</p>
      </div>

      <div className="metrics-grid">
        <div className="metric">
          <span className="metric-label">Renda total</span>
          <span className="metric-value green">{formatBRL(rendaTotal)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Total de despesas</span>
          <span className="metric-value red">{formatBRL(totalDespesas)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Saldo mensal</span>
          <span className={`metric-value ${saldo >= 0 ? "green" : "red"}`}>{formatBRL(saldo)}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Taxa de poupança</span>
          <span className={`metric-value ${taxaPoupanca >= 20 ? "green" : taxaPoupanca >= 10 ? "yellow" : "red"}`}>
            {taxaPoupanca}%
          </span>
        </div>
      </div>

      {result && (
        <div className="ai-analysis">
          <div className="ai-badge">✨ Análise da IA</div>
          <div className="analysis-text">
            {result.split("\n").map((line, i) => (
              line.trim() ? <p key={i}>{line}</p> : <br key={i} />
            ))}
          </div>
        </div>
      )}

      <button className="btn-secondary full-width" onClick={onReset}>
        🔄 Fazer nova simulação
      </button>
    </div>
  );
}

export default function App() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("edu-fin-dark") === "true"; } catch { return false; }
  });
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem("edu-fin-form");
      return saved ? JSON.parse(saved) : initialForm;
    } catch { return initialForm; }
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    try { localStorage.setItem("edu-fin-dark", dark); } catch {}
  }, [dark]);

  useEffect(() => {
    try { localStorage.setItem("edu-fin-form", JSON.stringify(form)); } catch {}
  }, [form]);

  const update = useCallback((name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
  }, []);

  const analyze = async () => {
    setLoading(true);
    setResult(null);

    const rendaTotal = Number(form.renda || 0) + Number(form.rendaExtra || 0);
    const totalDespesas = [form.moradia, form.alimentacao, form.transporte, form.lazer, form.dividas]
      .reduce((a, b) => a + Number(b || 0), 0);
    const saldo = rendaTotal - totalDespesas;

    const prompt = `Você é um educador financeiro especialista no mercado brasileiro. Analise os dados financeiros a seguir e forneça um diagnóstico honesto e personalizado em português.

DADOS DO USUÁRIO:
- Nome: ${form.nome || "Usuário"}, Idade: ${form.idade} anos
- Renda mensal: R$ ${rendaTotal.toLocaleString("pt-BR")}
- Despesas:
  • Moradia: R$ ${Number(form.moradia || 0).toLocaleString("pt-BR")}
  • Alimentação: R$ ${Number(form.alimentacao || 0).toLocaleString("pt-BR")}
  • Transporte: R$ ${Number(form.transporte || 0).toLocaleString("pt-BR")}
  • Lazer: R$ ${Number(form.lazer || 0).toLocaleString("pt-BR")}
  • Dívidas: R$ ${Number(form.dividas || 0).toLocaleString("pt-BR")}
- Saldo mensal: R$ ${saldo.toLocaleString("pt-BR")}
- Poupança atual por mês: R$ ${Number(form.poupancaAtual || 0).toLocaleString("pt-BR")}
- Objetivo: ${form.objetivo}
- Meta: R$ ${Number(form.valorMeta || 0).toLocaleString("pt-BR")} em ${form.prazo} meses

Forneça:
🔍 DIAGNÓSTICO: Avalie a saúde financeira atual de forma direta (3-4 frases).
💡 RECOMENDAÇÕES: Liste 3 ações práticas e específicas com base nos dados (seja concreto, use os números reais).
📅 PLANO PARA A META: Calcule se é viável atingir a meta no prazo e o que seria necessário poupar por mês. Seja realista.
⚠️ PONTOS DE ATENÇÃO: Identifique riscos ou desequilíbrios nas finanças desta pessoa.
✅ PRÓXIMOS PASSOS: Sugira 2-3 ações para esta semana.

Seja direto, empático e use linguagem simples. Mencione o nome ${form.nome || "da pessoa"} quando adequado.`;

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
      const data = await response.json();
      const text = data.content?.map((b) => b.text || "").join("\n") || "Não foi possível gerar análise.";
      setResult(text);
      setDone(true);
    } catch (err) {
      setResult("Erro ao conectar com a IA. Verifique sua conexão e tente novamente.");
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm(initialForm);
    setStep(0);
    setResult(null);
    setDone(false);
    try { localStorage.removeItem("edu-fin-form"); } catch {}
  };

  const canNext = () => {
    if (step === 0) return form.nome.trim() && form.idade;
    if (step === 1) return form.renda;
    if (step === 2) return form.moradia || form.alimentacao;
    if (step === 3) return form.objetivo && form.valorMeta;
    return true;
  };

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #F7F8FA;
          --surface: #FFFFFF;
          --border: #E2E6EC;
          --text: #1A1D23;
          --text-muted: #6B7280;
          --accent: #2563EB;
          --accent-light: #EFF6FF;
          --green: #16A34A;
          --red: #DC2626;
          --yellow: #CA8A04;
          --shadow: 0 2px 16px rgba(0,0,0,0.08);
        }
        .dark {
          --bg: #0F1117;
          --surface: #1A1D2E;
          --border: #2D3148;
          --text: #F1F5F9;
          --text-muted: #94A3B8;
          --accent: #3B82F6;
          --accent-light: #1E2A4A;
          --shadow: 0 2px 16px rgba(0,0,0,0.4);
        }

        body { font-family: 'Inter', system-ui, sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; transition: background 0.3s, color 0.3s; }

        .app { min-height: 100vh; display: flex; flex-direction: column; }

        header {
          background: var(--surface);
          border-bottom: 1px solid var(--border);
          padding: 16px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky; top: 0; z-index: 10;
          box-shadow: var(--shadow);
        }

        .logo { display: flex; align-items: center; gap: 10px; }
        .logo-icon { font-size: 24px; }
        .logo-text { font-size: 18px; font-weight: 700; letter-spacing: -0.5px; }
        .logo-sub { font-size: 11px; color: var(--text-muted); font-weight: 400; display: block; margin-top: -2px; }

        .theme-btn {
          background: var(--accent-light);
          border: none;
          border-radius: 8px;
          padding: 8px 14px;
          color: var(--accent);
          font-size: 14px;
          cursor: pointer;
          font-weight: 500;
          transition: opacity 0.2s;
        }
        .theme-btn:hover { opacity: 0.8; }

        main { flex: 1; display: flex; align-items: flex-start; justify-content: center; padding: 32px 16px 48px; }

        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          width: 100%;
          max-width: 600px;
          box-shadow: var(--shadow);
          overflow: hidden;
        }

        .progress-bar {
          height: 4px;
          background: var(--border);
        }
        .progress-fill {
          height: 100%;
          background: var(--accent);
          transition: width 0.4s ease;
          border-radius: 0 4px 4px 0;
        }

        .step-nav {
          display: flex;
          padding: 20px 24px 0;
          gap: 6px;
        }
        .step-dot {
          flex: 1;
          text-align: center;
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
          padding-bottom: 8px;
          border-bottom: 2px solid var(--border);
          transition: all 0.3s;
        }
        .step-dot.active { color: var(--accent); border-color: var(--accent); }
        .step-dot.done { color: var(--green); border-color: var(--green); }

        .step-body { padding: 28px 24px; }

        .step-title { font-size: 22px; font-weight: 700; margin-bottom: 6px; }
        .step-desc { color: var(--text-muted); font-size: 14px; margin-bottom: 24px; }

        .step-fields { display: flex; flex-direction: column; gap: 16px; }

        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label { font-size: 13px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        .field input, .field select {
          background: var(--bg);
          border: 1.5px solid var(--border);
          border-radius: 10px;
          padding: 12px 14px;
          font-size: 15px;
          color: var(--text);
          outline: none;
          transition: border-color 0.2s;
          width: 100%;
        }
        .field input:focus, .field select:focus { border-color: var(--accent); }
        .field select option { background: var(--surface); }

        .nav-btns {
          display: flex;
          gap: 12px;
          padding: 0 24px 24px;
        }

        .btn-primary {
          flex: 1;
          background: var(--accent);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 14px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.1s;
        }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-primary:not(:disabled):hover { opacity: 0.9; }
        .btn-primary:not(:disabled):active { transform: scale(0.98); }

        .btn-secondary {
          background: var(--accent-light);
          color: var(--accent);
          border: none;
          border-radius: 10px;
          padding: 14px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        .btn-secondary:hover { opacity: 0.8; }
        .full-width { width: 100%; margin-top: 16px; }

        .loading-state { text-align: center; padding: 40px 24px; }
        .spinner { width: 48px; height: 48px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s linear infinite; margin: 0 auto 16px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .loading-text { font-size: 16px; font-weight: 600; margin-bottom: 6px; }
        .loading-sub { color: var(--text-muted); font-size: 14px; }

        .result-panel { padding: 28px 24px; }
        .result-header { margin-bottom: 24px; }
        .result-header h2 { font-size: 22px; font-weight: 700; }
        .result-subtitle { color: var(--text-muted); font-size: 13px; margin-top: 4px; }

        .metrics-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 24px;
        }
        .metric {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 14px;
        }
        .metric-label { display: block; font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 4px; }
        .metric-value { font-size: 16px; font-weight: 700; }
        .green { color: var(--green); }
        .red { color: var(--red); }
        .yellow { color: var(--yellow); }

        .ai-badge {
          display: inline-block;
          background: linear-gradient(135deg, #6366F1, #2563EB);
          color: white;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
          margin-bottom: 16px;
          letter-spacing: 0.5px;
        }

        .ai-analysis {
          background: var(--accent-light);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .analysis-text p { font-size: 14px; line-height: 1.7; color: var(--text); margin-bottom: 8px; }
        .analysis-text p:last-child { margin-bottom: 0; }

        @media (max-width: 480px) {
          .metrics-grid { grid-template-columns: 1fr; }
          .step-body { padding: 20px 16px; }
          .nav-btns { padding: 0 16px 20px; }
          .result-panel { padding: 20px 16px; }
        }
      `}</style>

      <div className={`app ${dark ? "dark" : ""}`}>
        <header>
          <div className="logo">
            <span className="logo-icon">📊</span>
            <div className="logo-text">
              FinEduca IA
              <span className="logo-sub">Educador Financeiro Inteligente</span>
            </div>
          </div>
          <button className="theme-btn" onClick={() => setDark((d) => !d)}>
            {dark ? "☀️ Claro" : "🌙 Escuro"}
          </button>
        </header>

        <main>
          <div className="card">
            {!done ? (
              <>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
                </div>

                <div className="step-nav">
                  {STEPS.map((s, i) => (
                    <div key={s} className={`step-dot ${i === step ? "active" : i < step ? "done" : ""}`}>
                      {i < step ? "✓ " : ""}{s}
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
                      {step === 0 && (
                        <>
                          <h2 className="step-title">Olá! Vamos começar 👋</h2>
                          <p className="step-desc">Conte um pouco sobre você para personalizar sua análise.</p>
                          <StepPerfil form={form} update={update} />
                        </>
                      )}
                      {step === 1 && (
                        <>
                          <h2 className="step-title">Sua renda 💰</h2>
                          <p className="step-desc">Informe seus ganhos mensais. Todos os valores são privados.</p>
                          <StepRenda form={form} update={update} />
                        </>
                      )}
                      {step === 2 && (
                        <>
                          <h2 className="step-title">Suas despesas 📋</h2>
                          <p className="step-desc">Estime seus gastos mensais. Não precisa ser exato.</p>
                          <StepDespesas form={form} update={update} />
                        </>
                      )}
                      {step === 3 && (
                        <>
                          <h2 className="step-title">Seus objetivos 🎯</h2>
                          <p className="step-desc">O que você quer conquistar? Isso guia as recomendações da IA.</p>
                          <StepObjetivos form={form} update={update} />
                        </>
                      )}
                    </div>

                    <div className="nav-btns">
                      {step > 0 && (
                        <button className="btn-secondary" onClick={() => setStep((s) => s - 1)}>
                          ← Voltar
                        </button>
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
              </>
            ) : (
              <ResultPanel form={form} result={result} onReset={reset} />
            )}
          </div>
        </main>
      </div>
    </>
  );
}
