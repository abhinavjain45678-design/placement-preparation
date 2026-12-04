import type { AiMlTopic, TechnicalTopic } from '../types/index';

export const TECHNICAL_TOPICS: TechnicalTopic[] = [
  {
    id: 'java-oop',
    subject: 'Core Java',
    title: 'OOP Pillars, Classes & Objects',
    summary: 'Encapsulation, Inheritance, Polymorphism, and Abstraction in modern Java.',
    explanation:
      'Java models software around classes (blueprints) and objects (heap instances). Encapsulation hides mutable fields behind private modifiers and validated accessors. Inheritance reuses behavior via `extends`. Polymorphism enables compile-time overloading and runtime overriding (dynamic method dispatch). Abstraction exposes contracts via `interface` and `abstract class`.',
    practicalExample: `interface PaymentProcessor {
    boolean pay(double amount);
}
class UpiProcessor implements PaymentProcessor {
    @Override
    public boolean pay(double amount) {
        return amount > 0;
    }
}`,
    interviewQuestions: [
      {
        question: 'When should you prefer an interface over an abstract class in Java?',
        answer: 'Use an interface to define a capability/contract across unrelated classes (supports multiple inheritance of type). Use an abstract class when closely related subclasses share mutable state or constructor logic.',
      },
      {
        question: 'Can private or static methods be overridden in Java?',
        answer: 'No. Private methods are invisible to subclasses, and static methods are bound at compile time (method hiding, not runtime polymorphism).',
      },
    ],
    mcqs: [
      {
        id: 'tech-java-1',
        module: 'technical',
        section: 'Core Java',
        topic: 'OOP',
        difficulty: 'Easy',
        format: 'single-mcq',
        question: 'Which polymorphism mechanism in Java is resolved at runtime via dynamic method dispatch?',
        options: ['Method Overloading', 'Method Overriding', 'Constructor Chaining', 'Static Binding'],
        correctAnswer: 'Method Overriding',
        explanation: 'The JVM invokes the overridden implementation based on the actual object type on the heap at runtime.',
      },
    ],
  },
  {
    id: 'java-collections',
    subject: 'Core Java',
    title: 'Collections Framework, Strings & Java 8',
    summary: 'HashMap internals, ArrayList vs LinkedList, String immutability, Streams, and Lambdas.',
    explanation:
      'Java Collections provide `List` (`ArrayList`, `LinkedList`), `Set` (`HashSet`, `TreeSet`), `Queue` (`ArrayDeque`, `PriorityQueue`), and `Map` (`HashMap`, `ConcurrentHashMap`). Since Java 8, `HashMap` converts colliding linked buckets longer than 8 nodes into balanced Red-Black Trees (`O(log n)` worst-case lookup). Strings are immutable and interned in the String Pool for safety and caching. Java 8 Streams support declarative `filter`, `map`, and `reduce` pipelines.',
    practicalExample: `List<String> names = List.of("Ananya", "Rohan", "Aarav");
List<String> aNames = names.stream()
    .filter(n -> n.startsWith("A"))
    .map(String::toUpperCase)
    .toList();`,
    interviewQuestions: [
      {
        question: 'Why must you override `hashCode()` whenever you override `equals()`?',
        answer: 'Hash-based collections (`HashMap`, `HashSet`) locate buckets via `hashCode()` first. Equal objects with differing hash codes will land in different buckets and fail lookups.',
      },
      {
        question: 'Why are Java Strings immutable?',
        answer: 'Immutability allows safe String Pool sharing, thread safety without synchronization, cached `hashCode()` for fast `HashMap` keys, and security for file paths/URLs.',
      },
    ],
    mcqs: [
      {
        id: 'tech-java-2',
        module: 'technical',
        section: 'Core Java',
        topic: 'Collections',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'In Java 8+, what data structure replaces a HashMap bucket linked list when collisions exceed the treeify threshold (8)?',
        options: ['AVL Tree', 'Red-Black Tree', 'Min-Heap', 'Skip List'],
        correctAnswer: 'Red-Black Tree',
        explanation: 'Java 8 treeifies heavy collision buckets into Red-Black Trees (when table capacity >= 64) to prevent O(n) degradation.',
      },
    ],
  },
  {
    id: 'java-jvm-threads',
    subject: 'Core Java',
    title: 'JVM/JRE/JDK, Exceptions, Multithreading & JDBC',
    summary: 'JVM memory layout, checked vs unchecked exceptions, synchronization, and JDBC lifecycle.',
    explanation:
      'JDK includes development tools (`javac`) + JRE; JRE bundles standard libraries + JVM. JVM executes bytecode using Heap (objects), Stack (per-thread frames), and Metaspace (class metadata). Checked exceptions (`IOException`, `SQLException`) require explicit handling; unchecked (`NullPointerException`) inherit from `RuntimeException`. Multithreading uses `ExecutorService`, `synchronized`, `volatile`, and `ReentrantLock`. JDBC connects Java apps to relational DBs via `DriverManager`, `Connection`, and parameterized `PreparedStatement` (preventing SQL injection).',
    practicalExample: `try (PreparedStatement ps = conn.prepareStatement("SELECT id FROM users WHERE email = ?")) {
    ps.setString(1, email);
    ResultSet rs = ps.executeQuery();
}`,
    interviewQuestions: [
      {
        question: 'Why is `PreparedStatement` preferred over `Statement` in JDBC?',
        answer: 'It binds parameters safely to prevent SQL injection and allows the database engine to cache and reuse the compiled execution plan.',
      },
    ],
    mcqs: [
      {
        id: 'tech-java-3',
        module: 'technical',
        section: 'Core Java',
        topic: 'Multithreading',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'What does the `volatile` keyword guarantee in Java multithreading?',
        options: [
          'Atomicity of compound operations like i++',
          'Visibility of updates across threads and prevention of instruction reordering',
          'Mutual exclusion equivalent to synchronized blocks',
          'Automatic deadlock recovery',
        ],
        correctAnswer: 'Visibility of updates across threads and prevention of instruction reordering',
        explanation: 'volatile forces reads/writes to main memory so threads see latest values, though compound operations still need AtomicInteger or locks.',
      },
    ],
  },
  {
    id: 'dbms-normalization',
    subject: 'DBMS & SQL',
    title: 'Keys, Normalization (1NF–BCNF) & ACID Transactions',
    summary: 'Eliminating anomalies through normal forms and preserving integrity with ACID.',
    explanation:
      'Primary Keys uniquely identify rows; Foreign Keys enforce referential integrity. Normalization eliminates insertion, update, and deletion anomalies: 1NF (atomic columns), 2NF (no partial dependency on composite key), 3NF (no transitive dependency on non-key attributes), BCNF (every determinant is a candidate key). Transactions enforce Atomicity (all-or-nothing), Consistency (valid schema invariants), Isolation (concurrent execution safety), and Durability (persisted after commit).',
    practicalExample: `BEGIN;
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;`,
    interviewQuestions: [
      {
        question: 'What is the difference between 3NF and BCNF?',
        answer: '3NF allows a functional dependency X -> Y if Y is a prime attribute (part of a candidate key). BCNF is stricter: for every non-trivial dependency X -> Y, X must be a superkey.',
      },
    ],
    mcqs: [
      {
        id: 'tech-dbms-1',
        module: 'technical',
        section: 'DBMS & SQL',
        topic: 'Normalization',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'Which normal form specifically removes transitive dependencies of non-prime attributes on the primary key?',
        options: ['1NF', '2NF', '3NF', '4NF'],
        correctAnswer: '3NF',
        explanation: 'Third Normal Form (3NF) requires 2NF plus no non-key attribute depending on another non-key attribute.',
      },
    ],
  },
  {
    id: 'dbms-sql-queries',
    subject: 'DBMS & SQL',
    title: 'Joins, Group By, Having, Indexing, Views & Triggers',
    summary: 'Writing analytical SQL queries and optimizing query plans with B-Tree indexes.',
    explanation:
      'SQL Joins combine rows across tables (`INNER`, `LEFT`, `RIGHT`, `FULL`, `SELF`). `WHERE` filters rows before grouping; `GROUP BY` aggregates rows; `HAVING` filters aggregated groups. B-Tree indexes accelerate selective `WHERE`, `JOIN`, and `ORDER BY` clauses at the cost of extra write overhead and storage. Views save virtual queries; Stored Procedures encapsulate server-side SQL routines; Triggers fire automatically on `INSERT`/`UPDATE`/`DELETE`.',
    practicalExample: `SELECT d.name, COUNT(e.id) AS headcount, AVG(e.salary) AS avg_sal
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.active = TRUE
GROUP BY d.name
HAVING COUNT(e.id) >= 5;`,
    interviewQuestions: [
      {
        question: 'Explain the execution order difference between `WHERE` and `HAVING`.',
        answer: '`WHERE` filters individual rows before `GROUP BY` runs and cannot reference aggregate functions. `HAVING` filters grouped rows after `GROUP BY` and supports `COUNT()`, `AVG()`, `SUM()`.',
      },
    ],
    mcqs: [
      {
        id: 'tech-dbms-2',
        module: 'technical',
        section: 'DBMS & SQL',
        topic: 'SQL Queries',
        difficulty: 'Easy',
        format: 'single-mcq',
        question: 'Which SQL clause filters groups created by GROUP BY?',
        options: ['WHERE', 'HAVING', 'DISTINCT', 'ORDER BY'],
        correctAnswer: 'HAVING',
        explanation: 'HAVING evaluates conditions on grouped aggregate results.',
      },
    ],
  },
  {
    id: 'os-core',
    subject: 'Operating System',
    title: 'Processes, Threads, CPU Scheduling, Deadlocks & Virtual Memory',
    summary: 'Context switching, scheduling algorithms, Coffman deadlock conditions, and paging.',
    explanation:
      'A Process owns an isolated address space; Threads within a process share heap/code but keep separate stacks and registers. CPU Scheduling algorithms include FCFS, SJF, Priority, and Round Robin (time quantum). Deadlock requires four simultaneous Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Virtual Memory decouples logical addresses from physical RAM via Paging, Page Tables, and TLB caching (handling Page Faults with LRU/Optimal replacement).',
    practicalExample: `// Avoiding Circular Wait deadlock: always acquire locks in strict canonical order
lock(min(accountA, accountB));
lock(max(accountA, accountB));`,
    interviewQuestions: [
      {
        question: 'What is thrashing in virtual memory?',
        answer: 'When active processes demand more physical frames than RAM provides, the OS spends more time swapping pages to/from disk than executing useful CPU instructions.',
      },
    ],
    mcqs: [
      {
        id: 'tech-os-1',
        module: 'technical',
        section: 'Operating System',
        topic: 'Deadlocks',
        difficulty: 'Easy',
        format: 'single-mcq',
        question: 'Which of the following is NOT one of the four necessary Coffman conditions for deadlock?',
        options: ['Mutual Exclusion', 'Circular Wait', 'Preemptive Scheduling', 'Hold and Wait'],
        correctAnswer: 'Preemptive Scheduling',
        explanation: 'Deadlock requires NO Preemption, along with Mutual Exclusion, Hold and Wait, and Circular Wait.',
      },
    ],
  },
  {
    id: 'cn-core',
    subject: 'Computer Networks',
    title: 'OSI Model, TCP vs UDP, HTTP/HTTPS, DNS, IP & Routing',
    summary: 'Layered packet encapsulation, 3-way handshake, TLS encryption, and DNS resolution.',
    explanation:
      'The 7-layer OSI model (Physical, Data Link, Network, Transport, Session, Presentation, Application) maps practically onto the 4-layer TCP/IP stack. TCP establishes reliable ordered streams via a 3-way handshake (`SYN`, `SYN-ACK`, `ACK`) with congestion/flow control; UDP trades reliability for low-latency datagrams (DNS, VoIP, gaming). HTTPS wraps HTTP over TLS for confidentiality, integrity, and certificate-verified authenticity. DNS resolves human hostnames into IPv4/IPv6 addresses.',
    practicalExample: `Client --(SYN)--> Server
Client <--(SYN-ACK)-- Server
Client --(ACK)--> Server  // TCP connection established, TLS handshake follows for HTTPS`,
    interviewQuestions: [
      {
        question: 'Walk through what happens when you enter an HTTPS URL in a browser.',
        answer: '1) DNS lookup resolves domain to IP; 2) TCP 3-way handshake opens socket on port 443; 3) TLS handshake negotiates cipher & verifies server certificate; 4) Browser sends encrypted HTTP request; 5) Server streams HTML/CSS/JS response.',
      },
    ],
    mcqs: [
      {
        id: 'tech-cn-1',
        module: 'technical',
        section: 'Computer Networks',
        topic: 'Transport Layer',
        difficulty: 'Easy',
        format: 'single-mcq',
        question: 'Which transport protocol is connectionless and preferred for real-time video streaming where low latency outweighs retransmission?',
        options: ['TCP', 'UDP', 'SMTP', 'FTP'],
        correctAnswer: 'UDP',
        explanation: 'UDP sends datagrams without handshake or retransmission overhead.',
      },
    ],
  },
  {
    id: 'se-oops-design',
    subject: 'OOPs & Software Engineering',
    title: 'SOLID Principles, SDLC, Agile, Git & Testing',
    summary: 'Clean architecture principles, design patterns, CI/CD, and testing pyramid.',
    explanation:
      'SOLID guides maintainable OOP: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion. Common campus-interview patterns include Singleton, Factory, Strategy, and Observer. Agile Scrum organizes delivery into timeboxed sprints with backlog refinement, standups, and retrospectives, reinforced by unit, integration, and end-to-end automated tests.',
    practicalExample: `// Dependency Inversion: inject repository interface rather than concrete DB driver
class OrderService {
  constructor(private readonly repo: OrderRepository) {}
}`,
    interviewQuestions: [
      {
        question: 'Explain the Open/Closed Principle with a real example.',
        answer: 'Modules should be open for extension but closed for modification—for instance, adding a new DiscountStrategy class instead of adding more if/else branches to a core billing class.',
      },
    ],
    mcqs: [
      {
        id: 'tech-se-1',
        module: 'technical',
        section: 'OOPs & Software Engineering',
        topic: 'SOLID',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'Which SOLID principle states that high-level modules should depend on abstractions rather than concrete implementations?',
        options: ['Single Responsibility', 'Liskov Substitution', 'Interface Segregation', 'Dependency Inversion'],
        correctAnswer: 'Dependency Inversion',
        explanation: 'Dependency Inversion decouples business logic from low-level infrastructure implementations.',
      },
    ],
  },
  {
    id: 'cloud-python-web',
    subject: 'Cloud, Python & Web',
    title: 'Cloud Computing, Python Internals & REST/Web Architecture',
    summary: 'IaaS/PaaS/SaaS, containers, Python GIL/generators, REST semantics, and CORS.',
    explanation:
      'Cloud computing delivers elastic compute/storage across IaaS (VMs), PaaS (managed runtimes), and SaaS, scaling horizontally behind load balancers with Docker containers. In Python, understand mutable vs immutable types, list comprehensions, generators (`yield`), decorators, and the GIL. On the Web, REST APIs map CRUD to idempotent (`GET`, `PUT`, `DELETE`) and non-idempotent (`POST`) HTTP methods with semantic status codes (200, 201, 400, 401, 403, 404, 500).',
    practicalExample: `def stream_lines(path):
    with open(path) as f:
        for line in f:
            yield line.strip()  # O(1) memory generator`,
    interviewQuestions: [
      {
        question: 'What is the difference between `PUT` and `PATCH` in REST APIs?',
        answer: '`PUT` replaces the entire target resource representation (idempotent), whereas `PATCH` applies a partial update to specified fields.',
      },
    ],
    mcqs: [
      {
        id: 'tech-web-1',
        module: 'technical',
        section: 'Cloud, Python & Web',
        topic: 'HTTP & REST',
        difficulty: 'Easy',
        format: 'single-mcq',
        question: 'Which HTTP status code indicates that a user is authenticated but lacks permission to access the requested resource?',
        options: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found'],
        correctAnswer: '403 Forbidden',
        explanation: '401 signals missing/invalid authentication; 403 signals authenticated identity without sufficient authorization.',
      },
    ],
  },
];

export const AIML_TOPICS_CATALOG: string[] = [
  'Artificial Intelligence Fundamentals',
  'Machine Learning',
  'Supervised Learning',
  'Unsupervised Learning',
  'Reinforcement Learning',
  'Regression',
  'Classification',
  'Decision Trees',
  'Random Forest',
  'SVM',
  'KNN',
  'Clustering',
  'Neural Networks',
  'Deep Learning',
  'CNN',
  'RNN',
  'NLP',
  'Computer Vision',
  'Generative AI',
  'LLMs',
  'Prompt Engineering',
  'RAG',
  'Vector Databases',
  'Embeddings',
  'Transformers',
  'Fine-tuning',
  'Responsible AI',
  'Model Evaluation',
];

export const AIML_MODULES: AiMlTopic[] = [
  {
    id: 'aiml-foundations',
    group: 'Foundations & Classical ML',
    title: 'AI Fundamentals, Supervised, Unsupervised & Reinforcement Learning',
    explanation:
      'Artificial Intelligence spans rule-based search through statistical Machine Learning. Supervised Learning trains on labeled `(x, y)` pairs (Regression for continuous targets, Classification for discrete classes). Unsupervised Learning discovers structure without labels (K-Means/DBSCAN Clustering, PCA dimensionality reduction). Reinforcement Learning trains agents via state-action-reward feedback loops to maximize cumulative discounted reward.',
    realWorldExample:
      'Fraud detection combines Supervised Classification on historical chargebacks with Unsupervised Clustering to surface novel anomalous transaction rings.',
    scenarioQuestion:
      'Your e-commerce dataset has 99.5% legitimate orders and 0.5% fraud. A model predicting "legitimate" every time achieves 99.5% accuracy. How do you evaluate and fix it?',
    scenarioGuidance:
      'Replace accuracy with Precision-Recall AUC and F1-score, apply stratified splits, adjust class weights or threshold tuning, and avoid leaking oversampled rows across train/validation folds.',
    interviewQuestions: [
      {
        question: 'Explain the bias-variance tradeoff in plain terms.',
        answer: 'High bias (underfitting) means the model is too simple to capture true patterns. High variance (overfitting) means the model memorizes training noise and generalizes poorly on unseen data.',
      },
    ],
    mcqs: [
      {
        id: 'aiml-mcq-1',
        module: 'aiml',
        section: 'AI & ML',
        topic: 'Model Evaluation',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'Which evaluation metric is most informative when false negatives on a rare positive class (1% prevalence) are extremely costly?',
        options: ['Overall Accuracy', 'Recall & PR-AUC', 'R-squared', 'Mean Absolute Error'],
        correctAnswer: 'Recall & PR-AUC',
        explanation: 'Recall directly measures the fraction of actual positive cases caught, and PR-AUC focuses on minority-class performance.',
      },
    ],
  },
  {
    id: 'aiml-classical-models',
    group: 'Foundations & Classical ML',
    title: 'Regression, Classification, Trees, Random Forest, SVM, KNN & Clustering',
    explanation:
      'Linear/Ridge/Lasso Regression fits continuous relationships; Logistic Regression estimates class probabilities via sigmoid. Decision Trees split features using Gini Impurity or Information Gain; Random Forests bag multiple decorrelated trees to reduce variance. SVMs find maximum-margin hyperplanes (using RBF/polynomial kernels for non-linear boundaries). KNN predicts via nearest distance metrics (requires feature scaling). K-Means partitions data into K centroids minimizing within-cluster variance.',
    realWorldExample:
      'Credit underwriting often pairs Gradient Boosted Trees or Random Forests on tabular income/history features with SHAP feature importance for auditability.',
    scenarioQuestion:
      'Why does KNN degrade in 500-dimensional sparse feature spaces while Regularized Linear models remain stable?',
    scenarioGuidance:
      'Due to the curse of dimensionality, pairwise Euclidean distances become nearly equidistant in high dimensions; apply dimensionality reduction (PCA) or cosine similarity.',
    interviewQuestions: [
      {
        question: 'Why does Random Forest select a random subset of features at every split?',
        answer: 'Decorrelating trees prevents one dominant feature from making all trees identical, significantly lowering ensemble variance.',
      },
    ],
    mcqs: [
      {
        id: 'aiml-mcq-2',
        module: 'aiml',
        section: 'AI & ML',
        topic: 'Random Forest & Trees',
        difficulty: 'Easy',
        format: 'single-mcq',
        question: 'Which algorithm strictly requires feature scaling (standardization/normalization) before training because it relies on Euclidean distance?',
        options: ['Decision Tree', 'Random Forest', 'K-Nearest Neighbors (KNN)', 'Naive Bayes'],
        correctAnswer: 'K-Nearest Neighbors (KNN)',
        explanation: 'Tree splits are scale-invariant, whereas KNN distances are dominated by whichever feature has the largest numerical range.',
      },
    ],
  },
  {
    id: 'aiml-deep-learning',
    group: 'Deep Learning & Modalities',
    title: 'Neural Networks, Deep Learning, CNN, RNN, NLP & Computer Vision',
    explanation:
      'Deep Neural Networks compose linear layers with non-linear activations (ReLU, GELU) trained via Backpropagation and Adam/SGD optimizers, regularized with Dropout, Batch/LayerNorm, and weight decay. CNNs exploit spatial locality via convolutional filters and pooling for Computer Vision (classification, object detection, segmentation). RNNs/LSTMs process sequential tokens using recurrent hidden states (historically used in NLP before Transformers solved vanishing gradients and parallelization limits).',
    realWorldExample:
      'Automated quality inspection on factory lines uses CNN/Vision Transformer backbones fine-tuned on defect imagery to flag micro-cracks in milliseconds.',
    scenarioQuestion:
      'Your deep CNN achieves 99% training accuracy but stalls at 71% validation accuracy. List 3 concrete remedies.',
    scenarioGuidance:
      'Apply domain-appropriate data augmentation (flips, color jitter), increase regularization (Dropout, weight decay), use transfer learning from a pretrained backbone, and inspect for train/val distribution shift.',
    interviewQuestions: [
      {
        question: 'Why are non-linear activation functions essential in neural networks?',
        answer: 'Without non-linearities, stacking any number of linear matrix multiplications collapses algebraically into a single linear transformation incapable of modeling non-linear boundaries.',
      },
    ],
    mcqs: [
      {
        id: 'aiml-mcq-3',
        module: 'aiml',
        section: 'AI & ML',
        topic: 'Deep Learning',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'What primary advantage did Transformers introduce over RNNs for long-sequence NLP?',
        options: [
          'Zero GPU memory usage',
          'Parallel sequence processing and direct long-range token attention via Self-Attention',
          'Eliminating tokenization entirely',
          'No need for training data',
        ],
        correctAnswer: 'Parallel sequence processing and direct long-range token attention via Self-Attention',
        explanation: 'Self-attention computes pairwise token interactions in parallel without sequential step-by-step bottlenecking.',
      },
    ],
  },
  {
    id: 'aiml-genai-transformers',
    group: 'Generative AI & LLMs',
    title: 'Transformers, LLMs, Prompt Engineering & Fine-Tuning',
    explanation:
      'Transformers rely on Multi-Head Self-Attention (`softmax(QK^T / sqrt(d_k))V`), positional encodings, and residual feed-forward blocks. Large Language Models pretrain on next-token prediction, then align with Supervised Fine-Tuning (SFT) and preference optimization (RLHF/DPO). Prompt Engineering steers behavior via clear system instructions, few-shot examples, and structured JSON schemas. Parameter-Efficient Fine-Tuning (LoRA/QLoRA) adapts weights cheaply for specialized formats or domain styles.',
    realWorldExample:
      'Customer support copilots use structured-output prompting to classify ticket intent and extract order IDs before routing to deterministic backend tools.',
    scenarioQuestion:
      'A team wants an LLM to answer questions about internal HR policies updated every week. Should they fine-tune the base model or use RAG?',
    scenarioGuidance:
      'Use RAG (Retrieval-Augmented Generation) for frequently changing factual knowledge so documents can be updated immediately without retraining and answers can cite sources.',
    interviewQuestions: [
      {
        question: 'What is LoRA and why is it widely used for LLM fine-tuning?',
        answer: 'Low-Rank Adaptation freezes base model weights and trains small rank-decomposed adapter matrices, cutting GPU memory and storage dramatically while retaining quality.',
      },
    ],
    mcqs: [
      {
        id: 'aiml-mcq-4',
        module: 'aiml',
        section: 'AI & ML',
        topic: 'Transformers & LLMs',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'Why is the dot product QK^T divided by sqrt(d_k) in Scaled Dot-Product Attention?',
        options: [
          'To reduce sequence length by half',
          'To prevent large dot products from pushing softmax into regions with vanishing gradients',
          'To convert embeddings into binary vectors',
          'To remove positional information',
        ],
        correctAnswer: 'To prevent large dot products from pushing softmax into regions with vanishing gradients',
        explanation: 'Scaling keeps variance ~1 so softmax retains healthy gradients during backpropagation.',
      },
    ],
  },
  {
    id: 'aiml-rag-embeddings',
    group: 'Generative AI & LLMs',
    title: 'RAG, Embeddings, Vector Databases, Evaluation & Responsible AI',
    explanation:
      'Embeddings project text, code, or images into dense semantic vectors where cosine similarity reflects meaning. Vector Databases index embeddings using ANN structures (HNSW, IVF) for fast top-K retrieval. RAG pipelines chunk documents, retrieve relevant passages (often combining dense vector search + BM25 hybrid search + reranking), and inject grounded context into the LLM prompt. Responsible AI addresses hallucination mitigation, bias auditing, PII redaction, prompt-injection defense, and transparent human-in-the-loop review.',
    realWorldExample:
      'Enterprise documentation search combines chunked embeddings, hybrid BM25+vector retrieval, and citation grounding so engineers can verify every answer.',
    scenarioQuestion:
      'Your RAG assistant retrieves irrelevant chunks when users search for exact error codes like `ERR_CONN_409`. How do you fix retrieval?',
    scenarioGuidance:
      'Add hybrid retrieval combining lexical BM25 keyword search with dense vector search via Reciprocal Rank Fusion (RRF), plus a cross-encoder reranker.',
    interviewQuestions: [
      {
        question: 'How do you evaluate a RAG pipeline systematically?',
        answer: 'Evaluate retrieval separately (Recall@K, MRR, Context Precision) and generation separately (Faithfulness/Groundedness, Answer Relevance, and citation accuracy).',
      },
    ],
    mcqs: [
      {
        id: 'aiml-mcq-5',
        module: 'aiml',
        section: 'AI & ML',
        topic: 'RAG & Responsible AI',
        difficulty: 'Medium',
        format: 'single-mcq',
        question: 'Which approach best reduces factual hallucinations when an LLM answers queries over private company documentation?',
        options: [
          'Increasing sampling randomness',
          'Retrieval-Augmented Generation (RAG) with source grounding and refusal instructions when context is missing',
          'Removing system prompts',
          'Using shorter embeddings only',
        ],
        correctAnswer: 'Retrieval-Augmented Generation (RAG) with source grounding and refusal instructions when context is missing',
        explanation: 'Grounding answers strictly in retrieved verified passages and allowing the model to decline unsupported claims mitigates hallucination.',
      },
    ],
  },
];
