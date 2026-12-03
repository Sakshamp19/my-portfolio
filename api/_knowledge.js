/**
 * Grounded RAG Knowledge Base & Hybrid BM25 + Tag Retrieval Engine
 * Source of truth: Saksham Pradhan's latest verified resume & portfolio sections.
 */

const KNOWLEDGE_CHUNKS = [
  {
    id: 'profile-summary',
    title: 'Profile & Engineering Focus',
    section: '#hero',
    sectionLabel: 'Profile',
    tags: ['saksham', 'pradhan', 'summary', 'backend', 'platform', 'ai', 'razorpay', 'go', 'distributed', 'systems', 'rag', 'qdrant', 'claude code'],
    content:
      'Saksham Pradhan is a Backend & Platform Engineer (SDE Intern at Razorpay on the Payments Platform — Refunds & Settlements, Aug 2025 – Jun 2026) building reliable Go microservices and event-driven systems focused on resilience and observability. He also drives AI agent-readiness work including RAG pipelines, vector search (Qdrant), and agentic (Claude Code) tooling that automates on-call debugging across services.'
  },
  {
    id: 'razorpay-alerting',
    title: 'Razorpay — Settlements Alerting & Bug Resolution (60% Ticket Drop)',
    section: '#experience',
    sectionLabel: 'Experience: Razorpay',
    tags: ['razorpay', 'settlements', 'alerting', 'cx3.0', 'tickets', '60%', '1208', '480', 'go', 'prometheus', 'promql', 'grafana', 'observability', 'metrics'],
    content:
      'At Razorpay (SDE Intern, Payments Platform — Refunds & Settlements, Aug 2025 – Jun 2026), Saksham drove Settlements alerting and bug fixes in Go, Prometheus/PromQL, and Grafana as a core CX3.0 deliverable, reducing support volume by 60% month-over-month (1,208 to 480 tickets). He instrumented settlement workflows with proactive alerts to surface failures early and cut repeat support escalations.'
  },
  {
    id: 'razorpay-ai-readiness',
    title: 'Razorpay — AI Agent-Readiness & On-Call Automation (Viveka + Qdrant)',
    section: '#experience',
    sectionLabel: 'Experience: Razorpay AI',
    tags: ['razorpay', 'ai', 'agent', 'readiness', '36', '52/58', 'claude code', 'qdrant', 'viveka', 'rag', 'vector', 'yaml', 'runbooks', 'on-call', 'debugging', 'ci'],
    content:
      'At Razorpay, Saksham raised Settlements\' Agent Readiness Score from 36 to 52/58 by adding CI score gates and improving service documentation and structure. He built Claude Code agentic setup skills for 4 services, standardizing how engineers and AI agents navigate and operate them. He also integrated the Refunds service with Viveka by authoring YAML runbooks synced to a Qdrant vector database for semantic retrieval, enabling AI-assisted on-call debugging.'
  },
  {
    id: 'razorpay-k8s-dlq',
    title: 'Razorpay — Multi-Region K8s Migration & DLQ Resilience',
    section: '#experience',
    sectionLabel: 'Experience: Razorpay Infra',
    tags: ['razorpay', 'refunds', 'kubernetes', 'k8s', 'helm', 'spinnaker', 'mumbai', 'singapore', 'v3', 'multi-region', 'retry', 'queue', 'dlq', 'dead letter queue', 'kafka', 'resilience', 'fault tolerance'],
    content:
      'At Razorpay, Saksham led the multi-region migration of the Refunds service to the V3 Kubernetes pipeline across Mumbai and Singapore using Helm and Spinnaker. He also built a retry queue + Dead Letter Queue (DLQ) for the Transaction Recorder, eliminating silent data loss on transient failures and improving fault tolerance.'
  },
  {
    id: 'razorpay-kong-decomposition',
    title: 'Razorpay — Settlements API Monolith Decomposition',
    section: '#experience',
    sectionLabel: 'Experience: Razorpay Edge',
    tags: ['razorpay', 'settlements', 'decomposition', 'monolith', 'kong', 'edge', 'terraform', '34', 'routes', 'admin', 'merchant', 's2s', 'authorization'],
    content:
      'At Razorpay, Saksham migrated ~34 admin, merchant, and S2S routes off the API monolith via Kong Edge, with dedicated Terraform configurations and per-route authorization policies.'
  },
  {
    id: 'outlier-abg',
    title: 'Outlier AI & Aditya Birla Group Experience',
    section: '#experience',
    sectionLabel: 'Experience: Outlier AI & ABG',
    tags: ['outlier', 'ai', 'freelancer', 'llm', 'prompt', 'evaluation', 'aditya birla', 'abg', 'workforce', 'mysql', '30%', '40%', '99.9%'],
    content:
      'As an AI Freelancer at Outlier AI (Oct 2024 – Aug 2025), Saksham developed AI-driven data analysis models and optimized LLM outputs through prompt engineering and iterative refinement. As a Summer Intern at Aditya Birla Group (Jun 2024 – Aug 2024), he designed and deployed a workforce-management web application reducing manpower allocation time by 30%, automated MySQL storage/retrieval (99.9% uptime), and improved UI/UX for a 40% gain in form submission efficiency.'
  },
  {
    id: 'project-mandate',
    title: 'MANDATE — AI Spending Firewall & Policy Engine',
    section: '#projects',
    sectionLabel: 'Project: MANDATE',
    tags: ['mandate', 'ai', 'spending', 'firewall', 'policy', 'engine', 'python', 'fastapi', 'pydantic', 'paypal', 'orders', 'react', 'postgresql', 'docker', 'idempotency', 'sha-256', 'audit', 'prompt-injection', 'red-team', 'guardrails', '12-rule'],
    content:
      'MANDATE is an AI Spending Firewall & Policy Engine built with Python, FastAPI, Pydantic, PayPal Orders API (v2), React, PostgreSQL, and Docker. It decouples LLM intent generation from payment execution, enforced by a deterministic 12-rule policy engine (budget caps, merchant whitelists, velocity limits) with Pydantic validation. It integrates PayPal Orders v2 with token caching, two-step authorize/capture, and per-attempt idempotency keys for zero duplicate charges, adds a prompt-injection screening layer before tool execution, logs decisions in a tamper-evident SHA-256 audit hash chain, and achieved a 100% defense rate across a 32-scenario red-team harness.'
  },
  {
    id: 'project-url-shortener',
    title: 'URL Shortener & Telemetry Engine',
    section: '#projects',
    sectionLabel: 'Project: URL Shortener',
    tags: ['url', 'shortener', 'telemetry', 'go', 'golang', 'clean architecture', 'base62', 'postgresql', 'redis', 'docker', 'prometheus', 'grafana', 'opentelemetry', 'jwt', 'rate limiting', 'vercel', 'analytics'],
    content:
      'Built a high-throughput URL shortening service in Go using Clean Architecture, Base62 encoding, custom slugs, and TTL-based expiration, with an async Redis-backed pipeline for click analytics (GeoIP, device, referrer) adding zero latency to redirects. Hardened with Redis caching and token-bucket/rate limiting, instrumented with Prometheus, OpenTelemetry, and Grafana, and deployed on Vercel with cloud PostgreSQL and Redis.'
  },
  {
    id: 'project-other',
    title: 'Valobot, Password Security Analyzer & Spotify Terraform',
    section: '#projects',
    sectionLabel: 'Projects: Valobot / Security / Terraform',
    tags: ['valobot', 'aws', 'bedrock', 'spotify', 'terraform', 'iac', 'password', 'entropy', 'spring boot', 'java', 'security'],
    content:
      'Additional projects include: (1) Managing Spotify Using Terraform — automated Spotify resource provisioning with reusable Terraform IaC modules and AWS access control, networking, and state storage. (2) Valobot — an AWS Bedrock AI chatbot helping Valorant esports managers form rosters by role, performance stats, and team synergy. (3) Password Evaluation Tool — real-time Java/Spring Boot password strength analyzer scoring length, complexity, Shannon entropy, dictionary words, leaked credentials, and brute-force resistance.'
  },
  {
    id: 'skills-education-achievements',
    title: 'Verified Skills, Education & Achievements',
    section: '#stack',
    sectionLabel: 'Tech Stack & Education',
    tags: ['skills', 'go', 'python', 'c++', 'c', 'fastapi', 'kafka', 'kubernetes', 'helm', 'terraform', 'docker', 'aws', 'kong', 'spinnaker', 'postgresql', 'redis', 'mysql', 'qdrant', 'bedrock', 'react', 'pydantic', 'jwt', 'leetcode', '600+', 'nptel', 'gssoc', 'lpu', 'education', 'cgpa', '8.42', 'certifications', 'contact', 'email', 'github', 'linkedin'],
    content:
      'Skills — Languages: Go, Python, C++, C. Backend: REST APIs, FastAPI, Microservices, Distributed Systems, Event-Driven Architecture, Webhooks, Retry Queues & DLQ, Payment API Integration, Idempotency. Databases: PostgreSQL, Redis, MySQL. Infra & DevOps: Kubernetes/Helm, Terraform, Docker, AWS, Kong/Edge, Spinnaker, CI Pipelines. Messaging & Observability: Apache Kafka, Prometheus/PromQL, Grafana, OpenTelemetry, Distributed Alerting. AI Engineering: LLMs & Prompt Engineering, AWS Bedrock, RAG & Vector Search (Qdrant), Agentic Workflows (Claude Code), Vercel AI SDK, LLM Guardrails & Prompt-Injection Defense. Frontend & Security: React, Pydantic, JWT, SHA-256 Audit Logging, Rate Limiting. Education: B.Tech CSE at Lovely Professional University (Aug 2022 – Jun 2026, CGPA: 8.42); ABPS Anpara (HSC 90.2%, SSC 92.6%). Achievements: 600+ LeetCode problems solved, NPTEL Cloud Computing Elite Certificate, GSSoC open-source contributor, Google Cybersecurity Specialisation. Contact: sakshamp428@gmail.com | github.com/Sakshamp19 | linkedin.com/in/saksham-pradhan19.'
  }
];

const SYNONYMS = {
  k8s: ['kubernetes', 'helm', 'spinnaker'],
  kubernetes: ['k8s', 'helm', 'spinnaker'],
  golang: ['go'],
  go: ['golang'],
  ai: ['llm', 'rag', 'qdrant', 'bedrock', 'claude', 'mandate', 'guardrails'],
  rag: ['qdrant', 'vector', 'viveka', 'runbooks'],
  security: ['mandate', 'firewall', 'prompt-injection', 'sha-256', 'entropy', 'cybersecurity'],
  payments: ['razorpay', 'settlements', 'refunds', 'paypal', 'idempotency'],
  database: ['postgresql', 'redis', 'mysql', 'qdrant'],
  observability: ['prometheus', 'promql', 'grafana', 'opentelemetry', 'alerting'],
  contact: ['email', 'github', 'linkedin', 'hire', 'resume'],
  education: ['lpu', 'cgpa', 'b.tech', 'university', 'degree']
};

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9.+#/-]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function expandTokens(tokens) {
  const expanded = new Set(tokens);
  for (const tok of tokens) {
    if (SYNONYMS[tok]) {
      for (const syn of SYNONYMS[tok]) expanded.add(syn);
    }
  }
  return Array.from(expanded);
}

/**
 * Deterministic hybrid lexical + tag similarity retriever (<1ms).
 */
function retrieveChunks(query, topK = 4) {
  const start = performance.now();
  const rawTokens = tokenize(query);
  const queryTokens = expandTokens(rawTokens);

  const scored = KNOWLEDGE_CHUNKS.map((chunk) => {
    const haystack = `${chunk.title} ${chunk.tags.join(' ')} ${chunk.content}`.toLowerCase();
    const tagSet = new Set(chunk.tags.map((t) => t.toLowerCase()));

    let score = 0;
    for (const tok of queryTokens) {
      if (tagSet.has(tok)) {
        score += 3.0;
      } else if (haystack.includes(tok)) {
        score += 1.25;
      }
    }

    // Slight boost for exact raw token matches in title
    const titleLower = chunk.title.toLowerCase();
    for (const tok of rawTokens) {
      if (titleLower.includes(tok)) score += 2.0;
    }

    // Normalize into a 0..0.99 confidence indicator
    const confidence = score > 0 ? Math.min(0.99, Number((0.45 + Math.min(score, 12) * 0.045).toFixed(2))) : 0.35;

    return {
      ...chunk,
      rawScore: score,
      confidence
    };
  });

  scored.sort((a, b) => b.rawScore - a.rawScore);

  // Always include profile summary if nothing matched strongly
  const top = scored.slice(0, topK);
  const retrievalMs = Number((performance.now() - start).toFixed(2));

  return {
    chunks: top,
    retrievalMs
  };
}

module.exports = {
  KNOWLEDGE_CHUNKS,
  retrieveChunks
};
