// btech-verbal-questions.js
// B.Tech-level verbal aptitude dataset.
// Every question is single-choice with exactly four options.

const questions = [
  {
    category: "verbal",
    topic: "Sentence Correction",
    difficulty: "medium",
    questionText: "Choose the grammatically correct sentence.",
    options: [
      "Neither the developers nor the project manager were available.",
      "Neither the developers nor the project manager was available.",
      "Neither the developers or the project manager was available.",
      "Neither the developers nor the project manager have available."
    ],
    correctOption: 1,
    explanation: "With 'neither...nor', the verb agrees with the nearer subject. The nearer subject is the singular noun 'project manager', so 'was' is correct."
  },
  {
    category: "verbal",
    topic: "Sentence Correction",
    difficulty: "medium",
    questionText: "Choose the sentence with the correct use of 'fewer' and 'less'.",
    options: [
      "The new process produced less errors and fewer delays.",
      "The new process produced fewer errors and less delays.",
      "The new process produced fewer errors and fewer delays.",
      "The new process produced less errors and less delays."
    ],
    correctOption: 2,
    explanation: "Use 'fewer' with countable nouns such as errors and delays."
  },
  {
    category: "verbal",
    topic: "Tenses",
    difficulty: "medium",
    questionText: "By the time the review began, the engineering team _____ the performance report.",
    options: [
      "completes",
      "has completed",
      "had completed",
      "will complete"
    ],
    correctOption: 2,
    explanation: "The report was completed before another past event, so the past perfect tense 'had completed' is required."
  },
  {
    category: "verbal",
    topic: "Subject-Verb Agreement",
    difficulty: "medium",
    questionText: "The list of pending tasks _____ been shared with the team.",
    options: [
      "have",
      "are",
      "were",
      "has"
    ],
    correctOption: 3,
    explanation: "The subject is 'list', which is singular. The correct phrase is 'has been shared'."
  },
  {
    category: "verbal",
    topic: "Prepositions",
    difficulty: "medium",
    questionText: "The report focuses _____ reducing latency in distributed systems.",
    options: [
      "at",
      "in",
      "on",
      "for"
    ],
    correctOption: 2,
    explanation: "The correct collocation is 'focuses on'."
  },
  {
    category: "verbal",
    topic: "Vocabulary",
    difficulty: "medium",
    questionText: "Choose the word closest in meaning to 'mitigate'.",
    options: [
      "Increase",
      "Reduce the severity of",
      "Predict accurately",
      "Postpone indefinitely"
    ],
    correctOption: 1,
    explanation: "To mitigate a problem means to make it less severe, harmful, or difficult."
  },
  {
    category: "verbal",
    topic: "Vocabulary",
    difficulty: "medium",
    questionText: "Choose the word closest in meaning to 'ambiguous'.",
    options: [
      "Open to more than one interpretation",
      "Extremely detailed",
      "Completely incorrect",
      "Easy to measure"
    ],
    correctOption: 0,
    explanation: "Ambiguous information can be understood in more than one possible way."
  },
  {
    category: "verbal",
    topic: "Vocabulary",
    difficulty: "hard",
    questionText: "In the sentence 'The engineer gave a pragmatic solution', what does 'pragmatic' mean?",
    options: [
      "Based on practical considerations",
      "Based only on theory",
      "Designed to impress an audience",
      "Unrelated to the problem"
    ],
    correctOption: 0,
    explanation: "A pragmatic solution is practical and focused on what is workable in the real situation."
  },
  {
    category: "verbal",
    topic: "Critical Reasoning",
    difficulty: "hard",
    questionText: "A team introduced an automated test suite, and the number of production defects fell. Which fact would most weaken the claim that the test suite caused the improvement?",
    options: [
      "The team also reduced the number of features released during the same period.",
      "The test suite covered both old and new modules.",
      "The test suite ran faster than the previous manual checks.",
      "Developers received the test results before deployment."
    ],
    correctOption: 0,
    explanation: "If fewer features were released at the same time, the reduction in defects may be partly explained by lower change volume rather than the test suite alone."
  },
  {
    category: "verbal",
    topic: "Critical Reasoning",
    difficulty: "hard",
    questionText: "A manager says, 'All high-performing teams use daily meetings; therefore, daily meetings create high performance.' What is the main flaw?",
    options: [
      "Daily meetings are impossible to schedule.",
      "High-performing teams may use daily meetings without those meetings being the cause of their performance.",
      "High performance cannot be measured.",
      "Teams should never communicate daily."
    ],
    correctOption: 1,
    explanation: "The conclusion assumes causation from an observed association. Other factors may explain both the meetings and the performance."
  },
  {
    category: "verbal",
    topic: "Reading Comprehension",
    difficulty: "medium",
    passage: "A software team reduced its average bug-fixing time after introducing a triage system. However, the system was used only for high-priority bugs. The team therefore reported improvement in high-priority bug response, not in overall bug-fixing performance.",
    questionText: "What is the most accurate conclusion from the passage?",
    options: [
      "The triage system solved every type of software defect.",
      "The team proved that all bugs were fixed faster.",
      "The evidence supports improvement for high-priority bugs, but not necessarily for all bugs.",
      "The triage system had no measurable effect."
    ],
    correctOption: 2,
    explanation: "The system was used only for high-priority bugs, so the conclusion must be limited to that group."
  },
  {
    category: "verbal",
    topic: "Reading Comprehension",
    difficulty: "hard",
    passage: "The company introduced a flexible work policy. Employee satisfaction increased in the first quarter, but the survey response rate fell from 80 percent to 45 percent. Because non-respondents may have had different opinions from respondents, the company decided to collect more evidence before claiming that satisfaction had improved across the entire workforce.",
    questionText: "Why did the company avoid making a broad claim?",
    options: [
      "Flexible work policies cannot affect satisfaction.",
      "The survey was conducted during the first quarter.",
      "The lower response rate may have made the results unrepresentative of all employees.",
      "Employee satisfaction cannot be measured with a survey."
    ],
    correctOption: 2,
    explanation: "A lower response rate can create response bias if people who did not respond have different views from those who did."
  },
  {
    category: "verbal",
    topic: "Para Jumbles",
    difficulty: "medium",
    questionText: "Choose the most logical order of the following sentences: P. This reduces the time required to identify failures. Q. Automated monitoring collects system signals continuously. R. Engineers can then investigate unusual behavior quickly. S. It also provides alerts when a metric crosses a threshold.",
    options: [
      "Q-S-P-R",
      "P-Q-R-S",
      "S-R-Q-P",
      "R-P-S-Q"
    ],
    correctOption: 0,
    explanation: "The paragraph should introduce monitoring, explain alerts, state the benefit of faster identification, and then explain the resulting engineering action."
  },
  {
    category: "verbal",
    topic: "Para Jumbles",
    difficulty: "hard",
    questionText: "Choose the most logical order of the following sentences: P. As a result, the team postponed the release. Q. The load test revealed a serious performance bottleneck. R. The engineers first reproduced the issue in a controlled environment. S. They then designed and tested a fix.",
    options: [
      "Q-R-S-P",
      "R-Q-P-S",
      "S-R-Q-P",
      "P-Q-R-S"
    ],
    correctOption: 0,
    explanation: "The problem is discovered first, reproduced second, fixed third, and the release decision follows."
  },
  {
    category: "verbal",
    topic: "Sentence Completion",
    difficulty: "medium",
    questionText: "The documentation was concise _____ it included all information required to configure the service.",
    options: [
      "because",
      "yet",
      "unless",
      "although"
    ],
    correctOption: 1,
    explanation: "'Yet' expresses the contrast between being concise and still being complete."
  },
  {
    category: "verbal",
    topic: "Sentence Completion",
    difficulty: "medium",
    questionText: "The deployment was delayed _____ a dependency had not been updated in the staging environment.",
    options: [
      "because",
      "despite",
      "unless",
      "whereas"
    ],
    correctOption: 0,
    explanation: "'Because' introduces the reason for the delay."
  },
  {
    category: "verbal",
    topic: "Active and Passive Voice",
    difficulty: "medium",
    questionText: "Choose the active-voice version of: 'The incident report was reviewed by the security team.'",
    options: [
      "The security team reviewed the incident report.",
      "The incident report reviewed the security team.",
      "The security team was reviewed by the incident report.",
      "The incident report has reviewing the security team."
    ],
    correctOption: 0,
    explanation: "In active voice, the doer becomes the subject: 'The security team reviewed the incident report.'"
  },
  {
    category: "verbal",
    topic: "Direct and Indirect Speech",
    difficulty: "hard",
    questionText: "Choose the correct indirect form of: The lead said, 'We will complete the migration tomorrow.'",
    options: [
      "The lead said that they would complete the migration the next day.",
      "The lead said that we will complete the migration tomorrow.",
      "The lead says that they would complete the migration yesterday.",
      "The lead said that they complete the migration the next day."
    ],
    correctOption: 0,
    explanation: "In reported speech, 'will' changes to 'would' and 'tomorrow' changes to 'the next day' when the reporting verb is in the past."
  },
  {
    category: "verbal",
    topic: "Technical Vocabulary",
    difficulty: "medium",
    questionText: "In software documentation, what does 'deprecate' usually mean?",
    options: [
      "To recommend an old feature for new projects",
      "To mark a feature as discouraged or scheduled for removal",
      "To increase the performance of a feature",
      "To permanently encrypt a feature"
    ],
    correctOption: 1,
    explanation: "A deprecated feature may continue to work temporarily, but users are advised to move to an alternative."
  },
  {
    category: "verbal",
    topic: "Technical Vocabulary",
    difficulty: "hard",
    questionText: "In a project discussion, what does 'feasible' mean?",
    options: [
      "Impossible under all conditions",
      "Likely to create confusion",
      "Practical and capable of being achieved",
      "Already completed and verified"
    ],
    correctOption: 2,
    explanation: "A feasible plan is realistic and can be achieved with the available constraints and resources."
  },
  {
    category: "verbal",
    topic: "Error Detection",
    difficulty: "hard",
    questionText: "Identify the part containing an error: 'Each of the servers have been configured according to the security policy.'",
    options: [
      "Each of",
      "the servers",
      "have been configured",
      "according to the security policy"
    ],
    correctOption: 2,
    explanation: "'Each' is singular, so the correct phrase is 'has been configured'."
  },
  {
    category: "verbal",
    topic: "Error Detection",
    difficulty: "hard",
    questionText: "Identify the part containing an error: 'The engineer is senior than the analyst and has more experience.'",
    options: [
      "The engineer",
      "is senior than",
      "the analyst",
      "has more experience"
    ],
    correctOption: 1,
    explanation: "The correct expression is 'senior to', not 'senior than'."
  },
  {
    category: "verbal",
    topic: "Analogy",
    difficulty: "medium",
    questionText: "Latency is to response time as throughput is to:",
    options: [
      "The amount of work completed per unit of time",
      "The number of software defects",
      "The age of a database",
      "The length of a source-code file"
    ],
    correctOption: 0,
    explanation: "Latency measures delay, while throughput measures the amount of work or data processed in a given time."
  },
  {
    category: "verbal",
    topic: "Inference",
    difficulty: "hard",
    questionText: "All approved changes must have a rollback plan. Change X has no rollback plan. What can be concluded?",
    options: [
      "Change X is approved.",
      "Change X is not approved.",
      "Change X has already been deployed.",
      "Change X is more reliable than other changes."
    ],
    correctOption: 1,
    explanation: "If every approved change must have a rollback plan, a change without one cannot be approved."
  },
  {
    category: "verbal",
    topic: "Business Communication",
    difficulty: "medium",
    questionText: "Which sentence is the clearest way to communicate a project risk?",
    options: [
      "There might be some issues later.",
      "The database migration may delay launch by two days because validation is incomplete; the data team will finish validation by Friday.",
      "Everyone knows the migration is risky.",
      "The launch is probably fine, but anything can happen."
    ],
    correctOption: 1,
    explanation: "The clearest statement identifies the risk, possible impact, reason, and next action."
  },
  {
    category: "verbal",
    topic: "Business Communication",
    difficulty: "hard",
    questionText: "Which sentence is most appropriate for a formal email requesting clarification?",
    options: [
      "What exactly are you even asking us to do?",
      "Please clarify which requirements are mandatory and provide the expected completion date.",
      "You did not explain anything properly.",
      "Send the details ASAP."
    ],
    correctOption: 1,
    explanation: "The second option is direct, professional, and specific about the information required."
  },
  {
    category: "verbal",
    topic: "Reading Comprehension",
    difficulty: "medium",
    passage: "The development team introduced code review for every production change. The process increased review time slightly, but it also caught several defects before release. The team decided to retain the process and improve its turnaround time.",
    questionText: "What decision did the team make?",
    options: [
      "Remove code review completely.",
      "Keep code review and work on making it faster.",
      "Increase the number of production defects.",
      "Stop releasing software."
    ],
    correctOption: 1,
    explanation: "The passage says the team retained code review while aiming to improve its speed."
  },
  {
    category: "verbal",
    topic: "Critical Reasoning",
    difficulty: "hard",
    questionText: "A survey shows that 80 percent of respondents prefer a new dashboard. Which additional fact would make this result less reliable?",
    options: [
      "The survey included users from several teams.",
      "The survey was sent only to users who had already requested the new dashboard.",
      "The dashboard was shown with clear instructions.",
      "The survey included both new and experienced users."
    ],
    correctOption: 1,
    explanation: "The respondents were self-selected and may not represent the broader user population, creating selection bias."
  }
];

module.exports = questions;
