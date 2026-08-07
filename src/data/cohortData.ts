export interface CandidateMember {
  id: string;
  name: string;
  jobRole: string;
  yearsExperience: number;
  education: string;
  status: string;
}

export interface CandidateMission {
  day: number;
  title: string;
  passed?: boolean;
  skipped?: boolean;
  attempts?: number;
}

export interface CandidateProfile {
  member: CandidateMember;
  missions: CandidateMission[];
  signals: {
    commitDays: number;
    missionsCompleted: number;
    missionsFirstTry: number;
  };
}

export interface CurriculumDay {
  day: number;
  title: string;
  type: string;
  tools: string[];
  objectives: string[];
}

export interface CurriculumModule {
  n: number;
  title: string;
  days: number[];
}

export interface CurriculumData {
  cohort: string;
  modules: CurriculumModule[];
  days: CurriculumDay[];
}

export const COHORT_CURRICULUM: CurriculumData = {
  cohort: "AI Cohort · 31 days · 8 modules",
  modules: [
    { n: 1, title: "Environment & Tooling", days: [1, 3] },
    { n: 2, title: "Data Foundations", days: [4, 6] },
    { n: 3, title: "Embeddings & Vector Search", days: [7, 10] },
    { n: 4, title: "LLM Core, Prompting & Fine-Tuning", days: [11, 15] },
    { n: 5, title: "Chatbot Application Build", days: [16, 20] },
    { n: 6, title: "Agentic AI & MCP", days: [21, 24] },
    { n: 7, title: "Evaluation, Security & Deployment", days: [25, 28] },
    { n: 8, title: "Production & Capstone", days: [29, 31] }
  ],
  days: [
    {
      day: 1,
      title: "VS Code & Python Environment Setup",
      type: "SETUP",
      tools: ["VS Code", "Python", "Python Extension", "Pylance", "Virtual Environment"],
      objectives: [
        "Install VS Code and Python on your machine",
        "Configure the Python extension and Pylance",
        "Create and activate a project virtual environment (.venv)",
        "Run and debug your first Python program inside VS Code"
      ]
    },
    {
      day: 2,
      title: "Local LLM & AI Coding Assistant Setup",
      type: "SETUP",
      tools: ["Ollama", "Qwen2.5-Coder", "GitHub Copilot", "Cline"],
      objectives: [
        "Install Ollama and download a local coding model",
        "Verify local model works through Ollama CLI",
        "Connect VS Code to local model using Copilot or Cline",
        "Confirm AI coding workflow works offline"
      ]
    },
    {
      day: 3,
      title: "First AI Project, React Frontend & GitHub",
      type: "BUILD",
      tools: ["Python", "Ollama", "FastAPI", "React", "Vite", "Git", "GitHub"],
      objectives: [
        "Build command-line chatbot powered by local Ollama model",
        "Scaffold FastAPI backend with health endpoint",
        "Create React app using Vite and connect frontend with FastAPI backend"
      ]
    },
    {
      day: 4,
      title: "Reading & Processing Structured Data",
      type: "BUILD",
      tools: ["Pandas", "SQLite", "SQL", "SQLAlchemy"],
      objectives: [
        "Load and clean structured datasets using Pandas",
        "Store processed data in SQLite database",
        "Write SQL queries to answer analytical healthcare questions"
      ]
    },
    {
      day: 5,
      title: "Reading & Processing Unstructured Data",
      type: "BUILD",
      tools: ["pdfplumber", "PyPDF", "python-docx", "Tesseract OCR", "BeautifulSoup", "Requests"],
      objectives: [
        "Extract text from healthcare PDFs and Word documents",
        "Perform OCR on scanned enrollment forms",
        "Clean and normalize extracted text from multiple sources"
      ]
    },
    {
      day: 6,
      title: "Building the Knowledge Base",
      type: "BUILD",
      tools: ["LangChain Text Splitters", "JSONL", "Python"],
      objectives: [
        "Convert structured and unstructured healthcare data into unified knowledge base",
        "Split long documents into retrieval-friendly chunks with rich metadata",
        "Export processed records into knowledge_base.jsonl file"
      ]
    },
    {
      day: 7,
      title: "Embeddings Explained",
      type: "AI_CORE",
      tools: ["Sentence Transformers", "OpenAI Embeddings", "Scikit-learn", "Matplotlib"],
      objectives: [
        "Understand text to vector embedding conversions",
        "Generate embeddings for knowledge base chunks",
        "Visualize embedding clusters using PCA and distance metrics"
      ]
    },
    {
      day: 8,
      title: "Vector Databases Overview",
      type: "BUILD",
      tools: ["ChromaDB", "Pinecone"],
      objectives: [
        "Learn vector database roles in RAG applications",
        "Set up local Chroma DB and cloud-based Pinecone index",
        "Compare local and managed vector DB indexing and search speeds"
      ]
    },
    {
      day: 9,
      title: "Building & Populating Vector Database",
      type: "BUILD",
      tools: ["ChromaDB", "Sentence Transformers"],
      objectives: [
        "Load knowledge base embeddings into vector DB with metadata filtering",
        "Test semantic similarity search for domain questions"
      ]
    },
    {
      day: 10,
      title: "Retrieval & Matching Engine",
      type: "SHIP_IT",
      tools: ["SQLite", "ChromaDB", "Python"],
      objectives: [
        "Build query router deciding between SQL, vector search, or hybrid retrieval",
        "Implement semantic retrieval and metadata filtering",
        "Merge and deduplicate results from multiple retrieval sources"
      ]
    },
    {
      day: 11,
      title: "RAG End-to-End & LLM API Basics",
      type: "BUILD",
      tools: ["OpenAI SDK", "Ollama", "Groq", "Python"],
      objectives: [
        "Connect retrieval engine to LLM to build complete RAG pipeline",
        "Create grounded prompt answering strictly from retrieved context"
      ]
    },
    {
      day: 12,
      title: "Prompt Engineering Fundamentals",
      type: "LEARN",
      tools: ["LLMs", "Prompt Templates"],
      objectives: [
        "Understand zero-shot, few-shot, and chain-of-thought prompting",
        "Design system prompt variations and compare accuracy/compliance"
      ]
    },
    {
      day: 13,
      title: "Function Calling & Structured Outputs",
      type: "BUILD",
      tools: ["OpenAI Function Calling", "Pydantic", "Python"],
      objectives: [
        "Define tool schemas for chatbot functions",
        "Implement LLM function calling with automatic execution and Pydantic validation"
      ]
    },
    {
      day: 14,
      title: "Fine-Tuning: Concepts & When to Use It",
      type: "LEARN",
      tools: ["JSONL", "OpenAI", "LoRA", "QLoRA"],
      objectives: [
        "Understand when fine-tuning is better than RAG or prompting",
        "Create high quality fine-tuning datasets in JSONL format"
      ]
    },
    {
      day: 15,
      title: "Fine-Tuning: Hands-On with LoRA & QLoRA",
      type: "SHIP_IT",
      tools: ["PEFT", "Transformers", "BitsAndBytes", "OpenAI Fine-Tuning", "LoRA"],
      objectives: [
        "Fine-tune LLM using LoRA / QLoRA workflow",
        "Compare base model vs fine-tuned model on unseen test cases"
      ]
    },
    {
      day: 16,
      title: "Chatbot Backend & API Integration",
      type: "BUILD",
      tools: ["FastAPI", "SQLite", "Python"],
      objectives: [
        "Create /chat API endpoint integrating retrieval and function calling",
        "Implement session-based conversation history management"
      ]
    },
    {
      day: 17,
      title: "Chatbot Frontend Development",
      type: "BUILD",
      tools: ["Streamlit", "Requests", "UUID"],
      objectives: [
        "Build interactive chat UI connecting frontend to FastAPI backend"
      ]
    },
    {
      day: 18,
      title: "Streaming Responses",
      type: "BUILD",
      tools: ["FastAPI", "StreamingResponse", "Server-Sent Events", "Streamlit"],
      objectives: [
        "Implement SSE real-time token streaming responses from LLM"
      ]
    },
    {
      day: 19,
      title: "Response Formatting & Rich Outputs",
      type: "BUILD",
      tools: ["Pydantic", "Markdown", "Streamlit"],
      objectives: [
        "Add citations to responses and render Markdown tables/cards"
      ]
    },
    {
      day: 20,
      title: "Conversation Memory & Context Management",
      type: "SHIP_IT",
      tools: ["SQLite", "FastAPI", "LLM", "Token Management"],
      objectives: [
        "Persist history across sessions and manage token windows with summarization"
      ]
    },
    {
      day: 21,
      title: "LangChain Agents & Tool Use",
      type: "BUILD",
      tools: ["LangChain", "LangChain Agents", "ReAct", "Python"],
      objectives: [
        "Build ReAct agent capable of selecting tools automatically based on reasoning"
      ]
    },
    {
      day: 22,
      title: "Multi-Agent Orchestration",
      type: "BUILD",
      tools: ["CrewAI", "LangGraph", "Python"],
      objectives: [
        "Create specialized agents and router agent for delegation across domains"
      ]
    },
    {
      day: 23,
      title: "Model Context Protocol (MCP)",
      type: "BUILD",
      tools: ["MCP Python SDK", "Claude Desktop", "Cline", "Python"],
      objectives: [
        "Build MCP server exposing tools over standardized Model Context Protocol"
      ]
    },
    {
      day: 24,
      title: "Agentic Chatbot Integration",
      type: "SHIP_IT",
      tools: ["LangChain", "MCP", "FastAPI", "Python"],
      objectives: [
        "Integrate agents, MCP tools, retrieval, and conversation memory with retry logic"
      ]
    },
    {
      day: 25,
      title: "Chatbot Evaluation & Testing",
      type: "SHIP_IT",
      tools: ["Python", "Evaluation Dataset", "Automated Testing"],
      objectives: [
        "Evaluate chatbot responses for grounding, accuracy, latency, and hallucination"
      ]
    },
    {
      day: 26,
      title: "Performance Optimization & Cost Management",
      type: "OPTIMIZE",
      tools: ["tiktoken", "Python", "FastAPI"],
      objectives: [
        "Measure token usage, optimize retrieval prompts, implement response caching"
      ]
    },
    {
      day: 27,
      title: "Security, Privacy & Guardrails",
      type: "BUILD",
      tools: ["FastAPI", "Python", "Authentication", "Input Validation"],
      objectives: [
        "Implement prompt-injection safeguards, input validation, and API authentication"
      ]
    },
    {
      day: 28,
      title: "Docker & Kubernetes Deployment",
      type: "SHIP_IT",
      tools: ["Docker", "Kubernetes", "FastAPI", "React"],
      objectives: [
        "Containerize backend/frontend and deploy to Kubernetes cluster with health checks"
      ]
    },
    {
      day: 29,
      title: "Monitoring, Logging & Observability",
      type: "BUILD",
      tools: ["Python Logging", "Prometheus", "Grafana"],
      objectives: [
        "Track latency, tool execution, and failures using Grafana & Prometheus"
      ]
    },
    {
      day: 30,
      title: "Production Readiness & Final Testing",
      type: "SHIP_IT",
      tools: ["FastAPI", "Docker", "Kubernetes", "Python"],
      objectives: [
        "Perform end-to-end load testing and complete operational documentation"
      ]
    },
    {
      day: 31,
      title: "Capstone Project & Final Demo",
      type: "CAPSTONE",
      tools: ["FastAPI", "React", "LangChain", "MCP", "Docker", "Kubernetes"],
      objectives: [
        "Demonstrate complete enterprise AI system showcasing RAG, agents, MCP, and K8s deployment"
      ]
    }
  ]
};

export const CANDIDATE_PROFILES: CandidateProfile[] = [
  {
    member: { id: "CAND-001", name: "Sarah Johnson", jobRole: "Senior Data Engineer", yearsExperience: 9, education: "MS Computer Science", status: "COMPLETED" },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 1 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 1 },
      { day: 10, title: "Retrieval & Matching Engine", passed: true, attempts: 2 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 4 },
      { day: 16, title: "Chatbot Backend & API Integration", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 2 },
      { day: 23, title: "Model Context Protocol (MCP)", passed: true, attempts: 2 },
      { day: 28, title: "Docker & Kubernetes Deployment", passed: true, attempts: 3 },
      { day: 29, title: "Monitoring, Logging & Observability", skipped: true },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 1 }
    ],
    signals: { commitDays: 28, missionsCompleted: 30, missionsFirstTry: 20 }
  },
  {
    member: { id: "CAND-002", name: "Alex Turner", jobRole: "Backend Software Engineer", yearsExperience: 5, education: "B.Tech Computer Science", status: "COMPLETED" },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 3 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 2 },
      { day: 10, title: "Retrieval & Matching Engine", passed: true, attempts: 4 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 5 },
      { day: 13, title: "Function Calling & Structured Outputs", passed: true, attempts: 4 },
      { day: 16, title: "Chatbot Backend & API Integration", passed: true, attempts: 1 },
      { day: 18, title: "Streaming Responses", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 3 },
      { day: 28, title: "Docker & Kubernetes Deployment", passed: true, attempts: 1 },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 2 }
    ],
    signals: { commitDays: 22, missionsCompleted: 29, missionsFirstTry: 10 }
  },
  {
    member: { id: "CAND-003", name: "Emily Chen", jobRole: "AI Engineer", yearsExperience: 6, education: "MS Artificial Intelligence", status: "COMPLETED" },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 1 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 1 },
      { day: 10, title: "Retrieval & Matching Engine", passed: true, attempts: 1 },
      { day: 11, title: "RAG End-to-End & LLM API Basics", passed: true, attempts: 1 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 1 },
      { day: 13, title: "Function Calling & Structured Outputs", passed: true, attempts: 1 },
      { day: 21, title: "LangChain Agents", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 1 },
      { day: 23, title: "Model Context Protocol (MCP)", passed: true, attempts: 1 },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 1 }
    ],
    signals: { commitDays: 31, missionsCompleted: 31, missionsFirstTry: 30 }
  },
  {
    member: { id: "CAND-004", name: "David Miller", jobRole: "Business Analyst", yearsExperience: 8, education: "MBA", status: "COMPLETED" },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 4 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 5 },
      { day: 10, title: "Retrieval & Matching Engine", passed: true, attempts: 5 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 3 },
      { day: 16, title: "Chatbot Backend & API Integration", passed: true, attempts: 2 },
      { day: 20, title: "Conversation Memory & Context Management", passed: true, attempts: 3 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 4 },
      { day: 23, title: "Model Context Protocol (MCP)", passed: true, attempts: 5 },
      { day: 28, title: "Docker & Kubernetes Deployment", skipped: true },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 2 }
    ],
    signals: { commitDays: 18, missionsCompleted: 28, missionsFirstTry: 6 }
  },
  {
    member: { id: "CAND-005", name: "Michael Brown", jobRole: "DevOps Engineer", yearsExperience: 10, education: "B.Tech Information Technology", status: "COMPLETED" },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 2 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 2 },
      { day: 10, title: "Retrieval & Matching Engine", passed: true, attempts: 2 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 4 },
      { day: 18, title: "Streaming Responses", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 2 },
      { day: 23, title: "Model Context Protocol (MCP)", passed: true, attempts: 3 },
      { day: 28, title: "Docker & Kubernetes Deployment", passed: true, attempts: 1 },
      { day: 29, title: "Monitoring, Logging & Observability", passed: true, attempts: 1 },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 1 }
    ],
    signals: { commitDays: 30, missionsCompleted: 31, missionsFirstTry: 22 }
  },
  {
    member: { id: "CAND-006", name: "Wendy Foster", jobRole: "Marketing Manager", yearsExperience: 12, education: "BA Marketing", status: "COMPLETED" },
    missions: [
      { day: 1, title: "VS Code & Python Environment Setup", passed: true, attempts: 3 },
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 5 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 5 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 4 },
      { day: 16, title: "Chatbot Backend & API Integration", passed: true, attempts: 4 },
      { day: 17, title: "Chatbot Frontend Development", passed: true, attempts: 2 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 5 },
      { day: 27, title: "Security, Privacy & Guardrails", skipped: true },
      { day: 28, title: "Docker & Kubernetes Deployment", skipped: true },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 3 }
    ],
    signals: { commitDays: 19, missionsCompleted: 24, missionsFirstTry: 2 }
  },
  {
    member: { id: "CAND-007", name: "Ethan Brooks", jobRole: "Computer Science Intern", yearsExperience: 0, education: "BS Computer Science (in progress)", status: "COMPLETED" },
    missions: [
      { day: 1, title: "VS Code & Python Environment Setup", passed: true, attempts: 1 },
      { day: 3, title: "First AI Project, React Frontend & GitHub", passed: true, attempts: 1 },
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 2 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 1 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 1 },
      { day: 16, title: "Chatbot Backend & API Integration", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 1 },
      { day: 27, title: "Security, Privacy & Guardrails", skipped: true },
      { day: 28, title: "Docker & Kubernetes Deployment", skipped: true },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 2 }
    ],
    signals: { commitDays: 26, missionsCompleted: 27, missionsFirstTry: 22 }
  },
  {
    member: { id: "CAND-008", name: "Harold Whitfield", jobRole: "Distinguished Engineer", yearsExperience: 28, education: "BS Computer Science", status: "COMPLETED" },
    missions: [
      { day: 1, title: "VS Code & Python Environment Setup", passed: true, attempts: 1 },
      { day: 4, title: "Reading & Processing Structured Data", passed: true, attempts: 1 },
      { day: 5, title: "Reading & Processing Unstructured Data", passed: true, attempts: 1 },
      { day: 14, title: "Fine-Tuning: Concepts & When to Use It", skipped: true },
      { day: 15, title: "Fine-Tuning: Hands-On with LoRA & QLoRA", skipped: true },
      { day: 21, title: "LangChain Agents", passed: true, attempts: 5 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 4 },
      { day: 23, title: "Model Context Protocol (MCP)", passed: true, attempts: 5 },
      { day: 27, title: "Security, Privacy & Guardrails", passed: true, attempts: 1 },
      { day: 28, title: "Docker & Kubernetes Deployment", passed: true, attempts: 1 },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 2 }
    ],
    signals: { commitDays: 25, missionsCompleted: 27, missionsFirstTry: 15 }
  },
  {
    member: { id: "CAND-009", name: "Zara Ahmadi", jobRole: "AI Engineer", yearsExperience: 1, education: "BS Computer Science", status: "COMPLETED" },
    missions: [
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 1 },
      { day: 8, title: "Vector Databases Overview", passed: true, attempts: 1 },
      { day: 10, title: "Retrieval & Matching Engine", passed: true, attempts: 1 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 1 },
      { day: 13, title: "Function Calling & Structured Outputs", passed: true, attempts: 1 },
      { day: 21, title: "LangChain Agents", passed: true, attempts: 1 },
      { day: 22, title: "Multi-Agent Orchestration", passed: true, attempts: 1 },
      { day: 23, title: "Model Context Protocol (MCP)", passed: true, attempts: 1 },
      { day: 27, title: "Security, Privacy & Guardrails", passed: true, attempts: 1 },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 1 }
    ],
    signals: { commitDays: 31, missionsCompleted: 31, missionsFirstTry: 29 }
  },
  {
    member: { id: "CAND-010", name: "Gerald Combs", jobRole: "IT Support Specialist", yearsExperience: 20, education: "AAS Information Technology", status: "COMPLETED" },
    missions: [
      { day: 1, title: "VS Code & Python Environment Setup", passed: true, attempts: 2 },
      { day: 7, title: "Embeddings Explained", passed: true, attempts: 5 },
      { day: 8, title: "Vector Databases Overview", passed: false, attempts: 4 },
      { day: 10, title: "Retrieval & Matching Engine", passed: false, attempts: 3 },
      { day: 12, title: "Prompt Engineering Fundamentals", passed: true, attempts: 5 },
      { day: 16, title: "Chatbot Backend & API Integration", passed: true, attempts: 4 },
      { day: 22, title: "Multi-Agent Orchestration", passed: false, attempts: 3 },
      { day: 27, title: "Security, Privacy & Guardrails", skipped: true },
      { day: 28, title: "Docker & Kubernetes Deployment", skipped: true },
      { day: 31, title: "Capstone Project & Final Demo", passed: true, attempts: 3 }
    ],
    signals: { commitDays: 22, missionsCompleted: 23, missionsFirstTry: 1 }
  }
];
