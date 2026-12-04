# How I Used AI

*Written at the end of the build, as a retrospective. The commit history is the record of the process; this explains it.*

I built this with an agentic coding tool (Claude Code) working in my terminal and browser. I treated it as a fast pair: it drafted code, tests and documents, and ran commands; I owned the problem, the decisions and the quality bar. This note explains how that split worked and how I kept the output correct.

## What I decided, what the agent did

| I decided | The agent did, under review |
|---|---|
| What to clarify before building (I sent questions to Incubyte and scoped the work from the answers) | Drafted the questions and the one-page requirements document from my notes |
| Scope and what to leave out (salary history, bulk import, live exchange rates, roles) | Wrote the reasoning into the docs |
| Architecture: Rails API + React in one deployable, PostgreSQL, Render + Neon | Scaffolded both apps, the Docker build and the CI workflow |
| Product calls, e.g. putting "pay for a group" on the Insights page rather than the Employees page (the agent recommended the Employees page) | Built each behaviour test-first |
| When something was good enough, and when it wasn't | Ran the checks and reported results |

## The instructions the agent worked under

These were standing rules for the whole build, not one-off prompts:

1. **Test first, one behaviour at a time.** Write one test for one thing the app should do, see it fail, and commit it (`test:`). Then write just enough code to make it pass, and commit that (`feat:`). Tidy up code only while all tests pass. Never put several behaviours in one commit.
2. **Prove it, don't assume it.** Before each commit, run the tests and code checks. A `test:` commit is only allowed if the new test fails because the feature is missing (not because of a typo in the test). A `feat:` commit is only allowed if every test and check passes.
3. **Small, fast, deterministic tests.** Each test creates the few employees it needs (usually two or three) and checks the result against numbers you can work out by hand. Tests never use the 10,000 demo employees, so they run in seconds and give the same result every time.
4. **Check it in the real app**, not just in tests, before calling a feature done.

## How I checked the output

- **Tests as the contract.** 130 backend examples and 37 frontend tests, each written to fail before the code existed.
- **Browser walkthroughs** with the full seed after each feature, on my machine and then on the live site. One walkthrough showed the app couldn't answer "what is the average Engineering salary in the US?", which became the "pay for a group" feature, recorded as a requirements change.
- **Automated gates.** CI runs the tests, linters, Brakeman and bundler-audit on every push, and Render deploys only after CI passes.
- **Reading the diffs.** Every change was reviewed before it was committed or pushed; anything that rewrote shared history needed my explicit go-ahead.
- **Checking claims against reality.** Before submitting, every factual statement in the README and design notes was checked against the code and re-measured.

## What I'd keep doing

- **Ask the agent to prove things.** A failing test, a reproduction, a measurement: not a confident summary.
- **Keep the decisions with me.** The agent's suggestions were often good, but scope, product and trade-off calls stayed mine, and some went against its recommendation.
