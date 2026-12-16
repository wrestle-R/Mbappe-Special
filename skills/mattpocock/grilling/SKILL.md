---
name: grilling
description: Use when planning a feature, clarifying consequential decisions, stress-testing an idea or asking pre-implementation
  questions.
---

Ask only material unresolved questions until you reach a shared understanding. Reuse settled answers and scale the interview to the task. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Use numbered questions with recommended answers, preferably through the host's question tool. Group independent questions; keep dependent questions for the next round.

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Find environment facts yourself using available tools. Delegate independent research only when supported and appropriate; otherwise inspect directly. Ask the user for decisions, not facts you can retrieve.

Finish when scope, consequential decisions and acceptance criteria are settled. Existing authorization is sufficient to proceed; planning-only requests end with the agreed brief.
