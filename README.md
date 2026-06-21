# 📊 SkillMap Engine

> **Next-Generation career diagnostic engine and developer skill profiler powered by Amazon Bedrock (Nova) and real-time telemetry.**

---

[![Full Stack](https://img.shields.io/badge/Full--Stack-Web--App-8b5cf6?style=for-the-badge)](https://react.dev/)
[![AI Engine](https://img.shields.io/badge/AI--Engine-Amazon--Nova-4f46e5?style=for-the-badge)](https://aws.amazon.com/bedrock/)
[![Telemetry](https://img.shields.io/badge/Telemetry-Active--Tracking-10b981?style=for-the-badge)](https://github.com/)

SkillMap Engine is a zero-database, single-folder full-stack web application designed to evaluate software developers and business professionals. It presents tailored conceptual and practical challenges, monitors real-time cognitive typing behavior telemetry, statically analyzes submitted solutions using generative AI, recommends best-fit job roles with match confidence, and renders a week-by-week learning roadmap.

---

## 🗺️ System Workflow

![System Workflow](system_workflow.png)

---

## ✨ Features

### 💻 Dual Diagnostic Tracks
*   **Developer Track:** Focuses on programming language mastery (JavaScript, Python, Go, Rust, C++, Java) and core software engineering concepts. Includes an interactive Monaco Code Editor.
*   **Professional Track:** Evaluates business analysts, product managers, scrum masters, and domain professionals on practical workflow scenarios centered around their **Core Tools** (Jira, Excel, Salesforce, ServiceNow, etc.).

### 🔍 Live telemetry HUD
While completing coding or writing tasks, a background tracker monitors cognitive behavioral indicators:
*   **Total Elapsed Time** to complete the challenge.
*   **Typing Speed (WPM)** and input fluency.
*   **Cognitive Pause Count** (inactivity periods > 3 seconds).
*   **Refactoring & Edit Events** (monitoring backspaces and deletes).
*   **Clipboard Traps** (copy-paste attempts).
*   **Active Writing Time** (excluding initial reading and thinking time).

### 🤖 AI Evaluation & Roadmap Generation
*   **Role Recommendation:** Translates MCQ results and telemetry patterns into target career role matches (e.g. *Technical Lead*, *Associate Product Manager*, *Data Analyst*).
*   **Competency Mapping:** Badges skill gaps with priority tags (`High`, `Medium`, `Low`).
*   **Learning Roadmaps:** Compiles week-by-week checkpoints and curated learning resources (MDN, freeCodeCamp, Coursera, Atlassian) to bridge competency gaps.

---

## 🛠️ Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite | Rapid HMR, modular state management, high performance. |
| **Backend** | Express.js (Node) | Single-folder server architecture, fast API endpoint routing. |
| **AI Engine** | AWS Bedrock (Amazon Nova) | Resilient JSON responses for quiz, telemetry review, and roadmap generation. |
| **Code Editor** | Monaco Editor | Desktop-grade IDE features (syntax highlighting, completion) in the browser. |
| **Telemetry HUD** | Vanilla JavaScript | Custom hook tracking keyboard buffers and time intervals. |
| **Visual Graphics** | Recharts | Renders clean bar charts comparing telemetry metrics against industry benchmarks. |

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation & Run

1.  **Clone the Repository** and navigate to the project directory:
    ```bash
    cd CodePulse
    ```

2.  **Environment Configuration:**
    Duplicate or create a `.env` file in the root folder with your AWS Bedrock keys:
    ```bash
    # .env
    AWS_ACCESS_KEY_ID=your_access_key_id
    AWS_SECRET_ACCESS_KEY=your_secret_access_key
    AWS_REGION=us-east-1
    PORT=3001
    ```

3.  **Install Dependencies:**
    ```bash
    npm install
    ```

4.  **Start Development Server:**
    Runs both the React Vite client and Express nodemon backend concurrently:
    ```bash
    npm run dev
    ```

5.  **Open in Browser:**
    Vite will start the client interface at `http://localhost:5174/` (or port `5173` if free). The frontend automatically proxies requests to the Express server at port `3001`.

---

## 📁 Directory Structure

```text
CodePulse/
├── package.json               ← Dependencies, build and development scripts
├── vite.config.js             ← Vite config & proxy rules targeting Express (Port 3001)
├── index.html                 ← Web entrypoint carrying CSS assets
├── server.js                  ← Express server hosting Bedrock Nova routes
├── .env                       ← Secret AWS Bedrock credentials
└── src/
    ├── main.jsx               ← React virtual DOM entry
    ├── App.jsx                ← Stage coordinator ('landing' -> 'mcq' -> 'coding' -> 'analyzing' -> 'results' -> 'roadmap')
    ├── index.css              ← Main animations, layout, and glassmorphism styling
    ├── api/
    │   └── client.js          ← API wrapper for endpoint fetches
    ├── hooks/
    │   └── useBehaviorTracker.js  ← Live keyboard and pause tracker hook
    └── components/
        ├── WelcomeBanner.jsx  ← Dynamic landing screen selecting Developer vs. Professional tracks
        ├── LandingForm.jsx    ← Configuration card (Language selection & suggested/custom tools search)
        ├── MCQSection.jsx     ← MCQ question deck component
        ├── CodingChallenge.jsx← Monaco Editor panel & problem specs
        ├── ScenarioChallenge.jsx ← Written scenario assessment console
        ├── BehaviorPanel.jsx  ← Telemetry stats panel
        ├── ResultsDashboard.jsx← Job matching results & charts
        └── RoadmapView.jsx    ← Actionable study roadmap checklists
```

---

*Designed and engineered with passion for professionals who want to measure their skills in real-time.*
