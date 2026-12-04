# Salary Management — Design Notes

This document explains how the system is built and why. Requirements are in [requirements.md](requirements.md).

## 1. Architecture

```mermaid
flowchart LR
    HR[HR Manager<br/>Browser] -->|HTTPS| APP

    subgraph APP[Single deployable — Docker image on Render]
        SPA[React SPA<br/>static build]
        API[Rails 8 API<br/>/api/v1/*]
    end

    API -->|SQL| DB[(PostgreSQL<br/>Neon)]
```

- **One repository, two apps.** `backend/` is an API-only Rails app. `frontend/` is a React + TypeScript app built with Vite.
- **One deployment.** A multi-stage Docker build compiles the frontend into the Rails image: hashed assets go in `public/` (cached for a year) and `index.html` in `spa/`, served uncached by a catch-all route. Rails serves both the API and the SPA.
- **Local development.** PostgreSQL runs in Docker Compose. Rails and Vite run as dev servers, and Vite proxies `/api` to Rails.

**Why this shape:** this is an internal tool with one user type, so two deployments would add CORS, extra configuration and another thing to fail, with no benefit. The frontend and backend still change for different reasons, so they stay separate behind a JSON API. That keeps each one testable and replaceable on its own.

## 2. Data Model

```mermaid
erDiagram
    COUNTRIES ||--o{ EMPLOYEES : "employs in"
    COUNTRIES {
        string code PK "ISO 3166 alpha-2, e.g. IN"
        string name
        string currency_code "ISO 4217, e.g. INR"
        decimal usd_rate "1 unit local = usd_rate USD"
        date rate_as_of
    }
    EMPLOYEES {
        bigint id PK
        string full_name
        string email "unique, case-insensitive"
        string job_title
        string department
        string country_code FK
        decimal salary "annual base, local currency"
        date hire_date
    }
    USERS {
        bigint id PK
        string email_address
        string password_digest
    }
```

| Decision | Reasoning |
|---|---|
| `salary` is `decimal(12,2)` in **local currency** | It's exact (no floating-point errors) and stores what HR actually pays. USD is derived, never stored, so changing a rate needs no data migration. |
| **`countries` table** holds currency and fixed USD rate | The foreign key guarantees every employee has a valid country. Converting to USD becomes a simple SQL join, and rates live in one place, seeded from a config file. |
| `job_title` and `department` are **plain strings** | HR can add a new title without a schema change. The UI suggests existing values to keep naming consistent. *Trade-off:* typos could split groups. Lookup tables would fix that, but they're heavier than this scope needs. |
| Database-level constraints | `NOT NULL`, a unique index on `lower(email)`, `CHECK (salary > 0)`. Data stays valid even if application validation is bypassed. |

**Indexes:** `lower(email)` (unique), `country_code`, `(country_code, job_title)`, `department`, `full_name` (default sort). Salary sorting uses a computed USD expression, so a plain `salary` index would not help it.

## 3. API (`/api/v1`, JSON)

| Method & Path | Purpose |
|---|---|
| `POST /session` · `DELETE /session` · `GET /session` | Log in, log out, current user |
| `GET /employees` | List with `page`, `per_page` (max 100), `q` (name or email), `country`, `department`, `job_title`, `sort`, `direction` |
| `GET / POST / PATCH / DELETE /employees/:id` | Employee CRUD |
| `GET /lookups` | Countries (with currency and rate), existing departments and job titles, for filters and forms |
| `GET /insights/overview` | Headcount, total payroll (USD), median salary (USD) |
| `GET /insights/countries` | Per country: headcount, min/max/avg/median in local currency and in USD |
| `GET /insights/countries/:code/job_titles` | Per job title within a country: headcount, min/avg/max |
| `GET /insights/departments` | Per department: headcount and payroll cost (USD) |
| `GET /insights/distribution?country=XX` | Employee count per salary band (organisation-wide in USD, or for one country) |
| `GET /insights/summary?country=&department=&job_title=&q=` | Headcount, average, median, min, max for the employees matching the list's filters (local currency for one country, else USD) |

**Conventions:** lists return `{ data, meta: { page, per_page, total } }`. Validation errors return `422 { errors: { field: [messages] } }`. Unauthenticated requests get `401`, missing records get `404`.

## 4. Backend Structure

- **Thin controllers.** They parse params, call a model or query object, and render JSON.
- **Query objects** hold read logic: `EmployeeSearch` (filter, search, sort, paginate) and one class per insight under `Insights::`. Each is small, has one job, and can be tested without HTTP.
- **Plain serializer objects** (no gem) control the JSON shape explicitly.
- **Authentication** is built by hand, test-first, rather than with the Rails 8 authentication generator, which would add a password-reset mailer and HTML views this API doesn't need. It uses `has_secure_password` (bcrypt) and an encrypted, HTTP-only session cookie. Frontend and API share an origin, so no tokens or CORS are needed, and the cookie is `SameSite=Strict`, which stops other sites from sending it (CSRF protection). Every endpoint requires sign-in by default; only signing in and out opt out. The HR user's credentials come from environment variables during seeding, so no password is committed.

## 5. Insights Computation

All aggregation happens **in PostgreSQL, in one query per insight** (two for the distribution: first the salary range, then the count per band). Nothing is loaded into Ruby to be summed.

- USD conversion: `employees.salary * countries.usd_rate` via a join.
- Median: `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ...)`.
- Distribution: `WIDTH_BUCKET` over the salary range, giving 10 equal-width bands. Bands are in USD for the organisation-wide view and in local currency for a single country, so HR sees familiar numbers.
- Pay summary: reuses `EmployeeSearch#scope`, so the numbers always describe exactly the employees the list shows; one aggregate query on top of it.

At 10,000 rows these queries take milliseconds, so no caching is added. *At much larger scale:* materialised views refreshed on write, or pre-aggregated tables.

## 6. Performance at 10,000 Employees

| Concern | Approach |
|---|---|
| Listing | Server-side offset pagination (default 25, max 100), with countries preloaded so a page costs a fixed number of queries. |
| Search | `ILIKE` on name and email. A sequential scan over 10k rows is a few ms. *At much larger scale:* a `pg_trgm` GIN index or keyset pagination. |
| Filters and sort | Backed by the indexes above. |
| Seeding | `insert_all` in batches of 1,000. 10,000 employees load in under a second locally. |
| Insights | Database aggregation, with only small result sets sent to the client. |

## 7. Seed Data

- **10,000 employees across about 10 countries**, generated with a **fixed random seed**, so every run produces the same data. That makes demos and bug reports reproducible.
- **Realistic salaries:** each job title has a USD base range, adjusted per country and converted to local currency. The insights then show meaningful patterns instead of noise.
- **Idempotent:** countries are upserted, and employees are only generated when the table is empty.

## 8. Frontend

- **Stack:** React, TypeScript, Vite, React Router, TanStack Query for server state (caching, loading and error states), and Mantine as the component library (tables, forms, drawer). The salary distribution chart is plain HTML and CSS: one simple bar chart didn't justify a charting dependency, and each bar is labelled for screen readers.
- **Pages:** Login · Employees (list, search, filters, sort, pagination) · Add/Edit employee · Insights (overview cards, pay for any group, country table with job-title drill-down, department table, distribution chart).
- A **typed API client** is the single place that knows URLs and response shapes.

## 9. Testing Strategy

| Layer | Tool | What it covers |
|---|---|---|
| Models | RSpec | Validations, normalisation (trimming, email case), USD conversion |
| Query objects | RSpec | Filters, search, sort, pagination, and **every insight calculation** against small hand-built datasets with known answers |
| API | RSpec request specs | Status codes, JSON shape, authentication required, validation errors |
| Seed generator | RSpec | Generates valid, deterministic records (on a small count) |
| Frontend | Vitest + React Testing Library | Form validation and submission, list rendering, and the insight views, with the API mocked |

Tests use **small, explicit fixtures** (FactoryBot) and never the 10k seed, so they stay fast and deterministic. Development is test-first: a failing test, the minimum code to pass, then a refactor.

**Left out:** end-to-end browser tests. The value is low for this scope compared with setup and CI time, and request specs plus component tests cover the contract on each side.

## 10. Delivery

- **CI (GitHub Actions):** RSpec against a Postgres service, RuboCop, Brakeman and bundler-audit, plus frontend type-check, lint, tests and production build, on every push.
- **Deployment:** Render (Docker web service) with Neon (managed PostgreSQL). Both have free tiers that don't expire. Render's free tier sleeps when idle, so the first request can take up to about a minute; the README says so.
- **Secrets:** `SECRET_KEY_BASE`, `DATABASE_URL` and the HR credentials are environment variables only. Nothing sensitive is committed.
