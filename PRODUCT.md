# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, equal weight; decide per surface which one a given choice serves.

- **English-speaking expats living in Germany** who need answers to rental-law
  questions (deposit, notice periods, rent increases, landlord access) in
  English, with sources they can check even though they read little German.
- **Recruiters and hiring managers for AI engineer roles in Germany** who
  evaluate the project as a portfolio artifact: they read the README, click the
  demo, judge the eval table, and maybe open the retrieval and eval modules.

## Product Purpose

Mietproof answers questions about German rental law in English. Every answer
cites the exact BGB paragraph it came from, shown as the German original with a
short English gloss and a link to the official source. It exists as a
production-style portfolio artifact that demonstrates what a RAG system needs
beyond a demo: measured retrieval quality, citations you can verify, evals that
block bad changes, and a UI that shows its work. Success means interviews for
the author and trustworthy answers for the end user.

## Positioning

The parts most portfolio repos skip: retrieval quality measured against a
hand-verified golden set, paragraph-level citations derived from retrieval
metadata so the model cannot invent a §, a calibrated scope gate that declines
off-topic questions before spending tokens, and honest operational limits. A
neighboring demo-grade RAG repo could not truthfully copy the measured numbers
or the verifiable-citation mechanism.

## Operating Context

- The recruiter path is: README → demo GIF → live demo → eval table → maybe
  the retrieval and eval modules. A dead demo link is the worst failure mode.
- Solo project, effectively one user at a time, near-zero budget, university
  OpenAI-compatible LLM endpoint that expires after graduation.
- The corpus is the official XML from gesetze-im-internet.de with its Stand
  date tracked end to end; the author hand-verifies golden-set items as a B2
  German reader.
- The public GitHub repo (preetdhanani/Mietproof) and its GitHub Pages render
  are part of the product surface.

## Capabilities and Constraints

- Fixed curated corpus: BGB rental law §§ 535-580a, 105 paragraphs, 298 chunks
  (one per Absatz), each with an English gloss. No user document uploads.
- Hybrid retrieval: BM25 over chunks plus multilingual-e5 semantic search over
  paragraphs, merged by reciprocal rank fusion, top 5 to the LLM.
- Citations: the model writes only `[n]`; code maps `[n]` to a § from chunk
  metadata; a verifier checks every German quote word for word and every §
  exists. A failed draft is retried once with the failures as feedback, then
  refused.
- Scope gate: a calibrated confidence floor (0.899) declines out-of-scope
  questions before the LLM call; the reply lists covered topics.
- Follow-up questions are rewritten into standalone questions before search.
- The UI streams a thinking feed of every pipeline step plus a Diagnose panel
  with one tab per step and the real numbers.
- Guardrails on the public demo: per-IP rate limit, daily token budget with
  alerting, concurrency cap, friendly 429s, explicit 503s with reasons.
- Provider is swappable at the HTTP layer only: `base_url` + model name via
  environment; no class hierarchy.
- Boundaries: general statutory information, not legal advice (footer, per
  answer, API description); corpus Stand date displayed in-product; no
  employment or visa law at launch (later as self-contained law packs); no
  auth or multi-tenancy.
- Language: the answer follows the question's language. German questions get
  German answers through the same retrieval, verification, and citation
  machinery; the disclaimer and the out-of-scope decline render in German
  too. The refusal path (verification failed twice) still replies in English.
  (Changed 2026-11-01: the launch constraint "no German answers" was lifted
  by the owner after the fixed-reply dead end failed real use.)

## Brand Commitments

- The name **Mietproof** is binding.
- The plain, short-sentence voice of the README is binding for product copy
  and docs.
- The line "General statutory information, not legal advice." appears in the
  README and must stay in equivalent product surfaces.
- MIT License. Repo: github.com/preetdhanani/Mietproof.

## Evidence on Hand

- Measured retrieval comparison (evals/results/retrieval_comparison.md):
  semantic 29/30 hit rate @5 at 21.1 ms p95; hybrid (shipped) 28/30 at 12.5 ms;
  BM25 alone 2/30.
- Golden set: 30 hand-verified questions with known correct paragraphs, each
  tagged with cited §§ and the Stand date it was verified against.
- Every eval run logged in evals/run_log.jsonl; deterministic gate results on
  record (28/30 hit rate, gate ≥ 90%; index integrity pass; quote fidelity
  pass; out-of-scope floor 90%).
- 90 unit, pipeline, streaming and API tests passing.
- Real screenshots (docs/screenshots/) and a recorded demo GIF (docs/demo.gif)
  captured from the running system.
- Interactive anatomy figure of the pipeline (anatomy/citation-line/).
- Absences future work must not fabricate: no live demo deployment yet, no
  RAGAS results yet, no testimonials, press, or user metrics.

## Product Principles

1. Every claim is checkable. Citations come from metadata, quotes are verified
   word for word, and every number in the README comes from running the system.
2. Show the work. The pipeline is visible while it runs; the trace is a
   feature, not a debug view.
3. Honest limits. Decline what the corpus cannot answer, name what the BGB
   does not regulate, display the Stand date, and label non-legal-advice.
4. Measure, then choose. Backends, thresholds, and prompt changes are settled
   by eval runs, not taste; results are published even when unflattering.
5. Degrade gracefully. Skip-not-fail CI, explicit errors with reasons, honest
   status badges, one-command rebuild from source.

## Open Decisions

- Live demo hosting not yet deployed (runbook exists; Oracle VM chosen on
  record, deployment pending).
- First scheduled RAGAS run still pending.
- Answer rules are sent twice in the prompt (~285 extra tokens); fix planned
  with an eval run before and after.
