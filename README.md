# 🚀 ExecAI — AI-Powered Executive Intelligence Platform

> **Turn business data into decisions with AI.**

ExecAI is a modern **AI-powered Executive Intelligence Platform** designed to help business leaders monitor operations, understand performance, identify risks, and generate actionable insights through a unified command center.

It combines **business analytics, conversational AI, project intelligence, CRM insights, executive reporting, and enterprise authentication** into a single platform.

---

## 🌟 Overview

Business leaders often need to switch between dashboards, project management tools, CRM systems, reports, and communication tools to understand what is happening across an organization.

**ExecAI brings these capabilities together into one intelligent interface.**

Users can interact with their business data using natural-language commands such as:

```text
"Show me the projects at highest risk."

"Analyze our revenue performance."

"Which leads need immediate attention?"

"Generate an executive summary."

"What operational issues require attention?"
```

Instead of simply displaying data, ExecAI uses AI to transform business information into **clear insights, recommendations, and executive-ready reports.**

---

## ✨ Key Features

### 🧠 AI Intelligence Center

A conversational AI interface powered by **Groq + LLaMA** that allows users to interact with business data using natural language.

Features include:

* Natural-language business queries
* Streaming AI responses
* Suggested commands
* Conversation history
* Context-aware business analysis
* AI-generated recommendations
* Executive summaries

---

### 📊 Executive Dashboard

A centralized command dashboard providing a real-time overview of business performance.

Includes:

* Revenue metrics
* Active projects
* Lead pipeline
* Project velocity
* Risk indicators
* Task activity
* Business health insights
* Live activity feed

---

### 📈 Business Analytics

Interactive analytics designed for executive decision-making.

Includes:

* Revenue trends
* Project performance
* Lead distribution
* Risk analysis
* Operational metrics
* Performance visualization
* Data-driven insights

Charts and visualizations are powered by **Recharts**.

---

### 📋 AI Executive Reports

Generate professional reports from business data using AI.

The reporting system can generate:

* Executive summaries
* Business performance reports
* Risk analysis
* Operational insights
* Strategic recommendations

Reports can be exported as **professional PDF documents** for presentations and executive review.

---

### 👥 CRM Intelligence

ExecAI provides lead and pipeline visibility through:

* Lead tracking
* Lead scoring
* Hot/Warm/Cold classification
* Revenue potential
* Contact history
* AI-assisted lead analysis

---

### 📁 Project Intelligence

Monitor projects through:

* Project progress
* Risk levels
* Delivery delays
* Bug counts
* Team workload
* Project status
* Performance analytics

This allows executives to quickly identify projects that require attention.

---

### 🔐 Enterprise Authentication & Security

ExecAI includes secure authentication using **Supabase Auth**.

Security features include:

* User authentication
* Session management
* Protected application routes
* Two-factor authentication (2FA)
* Authenticator-app support
* QR-code based setup
* TOTP verification
* Recovery codes
* User-specific data access

---

### 🎨 Dynamic Theme System

The platform supports a customizable interface with:

* Dark mode
* Premium light mode
* Custom accent colors
* Typography scaling
* Glassmorphism UI
* Responsive layouts

The interface is designed to provide a modern enterprise SaaS experience across desktop, tablet, and mobile devices.

---

## 🏗️ Architecture

```text
                    ┌─────────────────────┐
                    │       User          │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   ExecAI Frontend   │
                    │ React + Tailwind    │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
       ┌────────────┐   ┌────────────┐   ┌─────────────┐
       │ Supabase   │   │ Groq +     │   │ Recharts    │
       │ Database   │   │ LLaMA      │   │ Analytics   │
       └────────────┘   └────────────┘   └─────────────┘
              │                │
              ▼                ▼
       Business Data     AI Intelligence
              │                │
              └────────┬───────┘
                       ▼
             ┌─────────────────────┐
             │ Executive Insights  │
             │ Reports & Actions   │
             └─────────────────────┘
```

---

## 🛠️ Tech Stack

| Technology        | Purpose                     |
| ----------------- | --------------------------- |
| **React**         | Frontend application        |
| **Vite**          | Development & build tooling |
| **Tailwind CSS**  | UI styling                  |
| **Framer Motion** | Animations & interactions   |
| **Recharts**      | Data visualization          |
| **Lucide React**  | Interface icons             |
| **Supabase**      | Database & authentication   |
| **PostgreSQL**    | Relational data storage     |
| **Groq**          | AI inference                |
| **LLaMA**         | Large Language Model        |
| **JavaScript**    | Application logic           |
| **Vercel**        | Deployment                  |

---

## 📂 Project Structure

```text
execai/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── contexts/
│   ├── hooks/
│   ├── lib/
│   └── App.jsx
│
├── supabase/
│   └── migrations/
│
├── seedData.js
├── supabase_seed.sql
├── vercel.json
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Rohan-895/execai.git
cd execai
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GROQ_API_KEY=your_groq_api_key
```

> **Never commit API keys, Supabase service-role keys, or other secrets to GitHub.**

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## 🗄️ Database Seeding

ExecAI includes a database seeding system for generating realistic business data.

Run:

```bash
node seedData.js
```

The seeding system can populate the database with realistic:

* Projects
* Leads
* Chat messages
* Users
* Business activity

This allows the dashboard and analytics system to operate with realistic datasets instead of a small set of static records.

---

## 🤖 Example AI Workflows

### Risk Analysis

```text
User:
"Which projects are at highest risk?"

ExecAI:
Analyzes project progress, bugs, delays and workload
→ Identifies high-risk projects
→ Explains contributing factors
→ Provides recommendations
```

### Revenue Analysis

```text
User:
"Analyze our revenue performance."

ExecAI:
→ Analyzes revenue trends
→ Identifies growth patterns
→ Highlights anomalies
→ Generates executive insights
```

### Executive Reporting

```text
User:
"Generate an executive report."

ExecAI:
→ Analyzes business data
→ Generates an executive summary
→ Provides key findings
→ Produces strategic recommendations
→ Exports the report as PDF
```

---

## 🔐 Security

Security is an important part of ExecAI's architecture.

The application uses Supabase authentication and implements:

* Authenticated sessions
* Protected routes
* User-specific data access
* Row Level Security
* Two-factor authentication
* TOTP verification
* Recovery codes
* Secure session handling

Sensitive credentials should always be stored in environment variables and never committed to source control.

---

## 🎯 Why ExecAI?

Traditional dashboards require users to navigate multiple pages and interpret large amounts of data manually.

ExecAI introduces a **natural-language intelligence layer** on top of business analytics.

Instead of asking:

> "Where can I find the project risk report?"

Users can simply ask:

> **"Which projects require immediate attention?"**

The system transforms raw business data into **actionable executive intelligence.**

---

## 🔮 Future Improvements

Planned enhancements include:

* AI-driven workflow automation
* AI Action Center
* Automated task creation
* Intelligent resource allocation
* Advanced workforce analytics
* Predictive project delays
* Revenue forecasting
* Automated stakeholder notifications
* Advanced agentic workflows
* Real-time business anomaly detection

---

## 📸 Screenshots

Add screenshots of the following pages here:

```text
Dashboard
AI Intelligence Center
Analytics
Reports
Authentication / 2FA
Light Mode
Dark Mode
```

Example:

```markdown
![ExecAI Dashboard](./public/screenshots/dashboard.png)
```

---

## 🌐 Live Demo

**Live Demo:**
`YOUR_VERCEL_URL`

**Source Code:**
https://github.com/Rohan-895/execai

---

## 👨‍💻 Author

### Rohan

B.Tech — Artificial Intelligence & Machine Learning

Interested in:

* Artificial Intelligence
* Machine Learning
* Full-Stack Development
* Data Structures & Algorithms
* AI-powered applications
* Software Engineering

---

## 📄 License

This project is developed for educational, internship, and demonstration purposes.

```

### One important thing, Rohan

Your repository currently describes itself only as a **“React + Vite” template** and has no repository description, website, or topics.

After replacing the README, also change the GitHub repository's **About** section to:

> **AI-powered Executive Intelligence Platform for business analytics, conversational AI, risk analysis, and automated executive reporting.**

And add topics such as:

`react` `ai` `llm` `groq` `supabase` `tailwindcss` `business-intelligence` `dashboard` `artificial-intelligence` `machine-learning` `vite`

That will make someone opening your GitHub immediately understand that this is a **substantial AI product**, rather than a Vite starter project.
```
