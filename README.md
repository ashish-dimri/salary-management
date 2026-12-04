# Salary Management

A web app for ACME's HR Manager to maintain salaries for 10,000 employees across 10 countries, and to answer questions about how the organisation pays people, without Excel.

- **Live app:** https://salary-management-42pi.onrender.com (sign-in details are in the submission email)
- **Video walkthrough:** https://drive.google.com/file/d/1UiwFktGTkdyMpMeZG4i7vlnJwtA7HkMj/view?usp=sharing
- **Requirements (written first):** [docs/requirements.md](docs/requirements.md)
- **Design notes:** [docs/design.md](docs/design.md)
- **How I used AI:** [docs/ai-workflow.md](docs/ai-workflow.md)

> The live app runs on Render's free plan, which sleeps after 15 minutes without traffic. The first request after that can take 30–60 seconds; everything is fast after it wakes.

## What it does

**Employees.** A paginated list (25 a page) with search by name or email, filters for country, department and job title, and sorting by name, job title, department, country or salary (salary sorts by its USD value, so different currencies compare fairly). Add, edit and delete employees; validation (required fields, unique email, positive salary) is enforced by the model and the database, and errors show next to each field in the form. Salaries are kept in each country's own currency.

**Insights.** Answers to the questions HR actually asks:

| Question | Where |
|---|---|
| How many people, what do we spend, what's the typical salary? | Overview: headcount, annual payroll (USD), median salary (USD) |
| What is the average Engineering salary in the US? | **Pay for a group:** any mix of country, department and job title gives average, median and range, with a link to the matching employees |
| How does pay compare across countries? | By country: median in local currency and USD, average (USD) and range (local). Click a country to compare job titles inside it |
| Which departments cost the most? | By department: headcount, payroll and average (USD) |
| How is pay spread out? | Salary distribution, organisation-wide in USD or per country in local currency |

USD figures use a fixed exchange-rate table; the page shows its as-of date.

## Run it locally

You'll need Ruby 3.3.14, Node 26 and Docker (for PostgreSQL 17).

```bash
docker compose up -d                       # PostgreSQL on 127.0.0.1:5432

cd backend
bundle install
bin/rails db:prepare                       # creates the schema and seeds 10,000 employees
HR_EMAIL=hr@acme.example HR_PASSWORD='choose-a-long-one' bin/rails db:seed   # creates the HR login
bin/rails server                           # API on http://localhost:3000

cd ../frontend
npm install
npm run dev                                # app on http://localhost:5173 (proxies /api to Rails)
```

The seed is idempotent: re-running it never duplicates data, and it creates the HR user only when `HR_EMAIL` and `HR_PASSWORD` are set. It uses a fixed random seed, so everyone gets the same 10,000 employees.

### Tests and checks

```bash
cd backend  && bundle exec rspec && bin/rubocop && bin/brakeman && bin/bundler-audit check
cd frontend && npm test && npm run typecheck && npx oxlint src
```

The backend has 130 examples (about 1.3 s); the frontend has 41 tests (about 2 s). GitHub Actions runs all of these on every push, and Render deploys `main` only after they pass.

## How it's built

```
backend/    Rails 8.1 API (Ruby 3.3) + PostgreSQL
frontend/   React 19 + TypeScript, Vite, Mantine, TanStack Query, React Router
docs/       requirements and design notes
Dockerfile  one production image: builds the frontend, serves it from Rails
render.yaml Render blueprint (web service); the database is on Neon
```

- **One deployable.** A multi-stage Docker build compiles the React app and puts it inside the Rails image, so the browser talks to one origin: no CORS, no tokens, and a single thing to deploy. Hashed assets are cached for a year; `index.html` is never cached, so a deploy is picked up straight away.
- **Thin controllers, query objects for reads.** `EmployeeSearch` does filtering, search, sorting and paging. Each insight is its own small class under `app/queries/insights/`. "Pay for a group" reuses `EmployeeSearch#scope`, so its numbers always describe exactly the employees its link shows.
- **All aggregation in PostgreSQL.** Each insight is one query, or two for the distribution (find the range, then count per band): medians with `PERCENTILE_CONT`, bands with `WIDTH_BUCKET`, USD through a join on the country's rate. Nothing is loaded into Ruby to be summed.
- **Money is exact.** Salaries are `decimal(12,2)` in local currency. USD is calculated when needed, never stored, so changing an exchange rate needs no data migration.
- **The database enforces the rules too:** `NOT NULL`, a unique index on `lower(email)`, `CHECK (salary > 0)`, and a foreign key to `countries`.
- **Authentication** is a small hand-written session (`has_secure_password`, an encrypted HTTP-only `SameSite=Strict` cookie). Every endpoint requires sign-in unless it opts out. The HR password comes from environment variables and is never committed.

### Performance at 10,000 employees

Measured on my laptop against the full seed with `curl`, three requests each (total response time, including JSON):

| Request | Time |
|---|---|
| Employee list, page 200 sorted by salary | 14–16 ms (first request 54 ms) |
| Search + country filter | 9–15 ms |
| Each insight (overview, countries, departments, distribution, group pay) | 5–35 ms |

Seeding 10,000 employees takes about 0.6 s, using `insert_all` in batches of 1,000. What I'd change at much larger scale is in [design.md §6](docs/design.md#6-performance-at-10000-employees).

## Decisions and trade-offs

| Decision | Why | Cost |
|---|---|---|
| Rails API + React SPA in one image | Separate concerns, one deploy | The SPA needs a catch-all route in Rails |
| Fixed exchange rates in a `countries` table | Comparable, explainable numbers; no external dependency | Rates must be updated by hand |
| Job title and department as plain strings | HR can add new ones without a schema change; the form suggests existing values | A typo could split a group |
| Deleting an employee removes the record | Salary history is out of scope, so archiving would add states with no value | No undo |
| No end-to-end browser tests | Request specs and component tests cover each side of the API contract quickly | A mismatch between the two sides would only be caught by checking the app by hand, which I did |
| Hand-drawn distribution chart (HTML/CSS) instead of a chart library | One simple chart did not justify the dependency, and the bars are readable to screen readers | Less flexible if more charts are added |

**Left out on purpose:** salary history, bulk Excel import, live exchange rates, multiple users and roles. The reasons, and what I'd build next, are in [requirements.md](docs/requirements.md#deliberately-left-out).

## How I built this

- **Requirements first.** I wrote a one-page requirements document before any code, and cut scope deliberately. One requirement, "pay for any group", was added during the build after walking through the app showed the fixed breakdowns couldn't answer "average Engineering salary in the US". The document records that change.
- **Test-first, one behaviour at a time.** Each behaviour is a pair of commits: a failing test (`test:`), then the code that makes it pass (`feat:`), with `refactor:` commits only when the tests are green. The history has about 130 of these pairs; reading it in order tells the story of the build.
- **Small, fast tests.** Each test creates the two or three employees it needs and checks against numbers you can work out by hand; tests never use the 10,000 demo employees, so the whole suite runs in seconds. The frontend tests use Mock Service Worker, which fails any request a test didn't expect.
- **AI as a pair, with rules.** I built this with an agentic coding tool under fixed rules (test first, one behaviour per commit, everything checked in the real app); [docs/ai-workflow.md](docs/ai-workflow.md) explains what I decided and how I checked its output.
- **Checked in a real browser, not just in tests.** Walking through the app with real data caught problems the tests couldn't, such as the country drill-down appearing below the fold, which led to moving it into a side panel.
- **Security checks in CI.** Brakeman and bundler-audit run on every push. Brakeman flagged an old Ruby patch version, which I upgraded; its four SQL warnings are reviewed false positives (the SQL fragments are constants, not user input) and are recorded with notes in `config/brakeman.ignore`.
