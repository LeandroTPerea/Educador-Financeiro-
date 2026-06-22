# FinEduca IA — Documentação do Projeto

## O que o projeto faz

O **FinEduca IA** é um educador financeiro pessoal que roda no navegador. O usuário preenche um formulário simples com seus dados financeiros — renda, despesas e objetivos — e a aplicação envia essas informações para uma IA, que devolve um diagnóstico personalizado: o que está bem, o que precisa melhorar, se a meta financeira é viável e quais passos tomar essa semana.

---

## Como executar a aplicação

O projeto foi desenvolvido como um **Artifact React** e roda diretamente no Claude.ai — sem instalação, sem terminal, sem configuração.

Se quiser rodar localmente com Vite + React:

```bash
# 1. Crie o projeto
npm create vite@latest fin-educa -- --template react
cd fin-educa

# 2. Substitua o conteúdo de src/App.jsx pelo código do artifact

# 3. Instale e rode
npm install
npm run dev
```

> **Atenção:** a chamada à API da Anthropic funciona dentro do Claude.ai. Fora desse ambiente, você precisaria de um backend para guardar a chave de API com segurança.

---

## Quais tecnologias foram usadas

| Tecnologia | Para quê |
|---|---|
| **React** | Componentes, estado e renderização da interface |
| **CSS com variáveis** | Tema claro/escuro sem biblioteca externa |
| **localStorage** | Persistência do formulário e do histórico no navegador |
| **Anthropic API** | Geração do diagnóstico financeiro com IA |
| **Fetch API** | Comunicação com a API da IA |

---

## Qual melhoria foi implementada

A melhoria escolhida foi a **página de histórico de simulações** — um dos desafios propostos no repositório do curso.

O que ela faz:
- Salva automaticamente cada diagnóstico gerado no `localStorage`
- Exibe um botão no header com o contador de simulações salvas
- Mostra um card por simulação com nome, data, renda, saldo e taxa de poupança (com cores: verde, amarelo ou vermelho conforme a saúde financeira)
- Permite **reabrir** qualquer análise anterior com um clique
- Permite **excluir** simulações individualmente
- Guarda até 20 simulações

---

## Como testar o fluxo principal

1. **Abra o artifact** no Claude.ai
2. **Passo 1 — Perfil:** preencha nome e idade → clique em *Continuar*
3. **Passo 2 — Renda:** informe renda mensal e quanto poupa hoje → *Continuar*
4. **Passo 3 — Despesas:** preencha moradia, alimentação, transporte → *Continuar*
5. **Passo 4 — Objetivos:** escolha um objetivo, valor da meta e prazo → clique em *Gerar diagnóstico com IA*
6. **Aguarde** o spinner — a IA analisa e devolve o diagnóstico em segundos
7. **Leia o resultado:** métricas calculadas + análise completa da IA
8. **Clique em "📂 Ver histórico"** — a simulação já estará salva lá
9. **Faça uma nova simulação** e veja o histórico acumulando

---

## O que aprendi durante o desafio

**Sobre integração com IA:**
A qualidade da resposta depende diretamente do prompt. Estruturar o prompt com seções claras (diagnóstico, recomendações, plano, alertas) faz a IA devolver um texto muito mais útil do que um prompt genérico.

**Sobre UX em formulários longos:**
Dividir em etapas reduz a sensação de "formulário grande". Validar cada etapa antes de avançar evita frustrações no final do fluxo.

**Sobre estado e localStorage:**
Salvar o formulário a cada mudança evita que o usuário perca dados ao fechar a aba por acidente. Para o histórico, limitar a 20 itens e usar `Date.now()` como ID é simples e eficaz.

**Sobre temas claro/escuro:**
Usar variáveis CSS (`--bg`, `--text`, `--accent` etc.) em vez de classes condicionais por componente mantém o código limpo — trocar o tema é só adicionar uma classe `.dark` no elemento raiz.

**Sobre tratamento de erros:**
Nunca assumir que a API vai responder com sucesso. Verificar `response.ok` antes de processar e exibir uma mensagem amigável (não um erro técnico) faz muita diferença na experiência do usuário.
