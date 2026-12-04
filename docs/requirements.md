# Salary Management — Requirements

## Goal
Replace ACME's spreadsheet-based salary tracking with a web application that lets the HR Manager **maintain salary data for ~10,000 employees across multiple countries** and **understand how the organisation pays people**.

## User & Problem
**Persona:** the organisation-wide HR Manager, the single user, who has access to all employees in all countries.
**Today:** salary data lives in Excel. Finding, updating and comparing records across 10,000 rows and several currencies is slow and error-prone, and answering pay questions means building spreadsheet formulas by hand.

## Scope & Features

**1. Employee salary management**
- Paginated employee list with search (name or email), filters (country, department, job title) and sorting (e.g. by salary).
- Add, view, edit and remove an employee.
- Validation: required fields, unique email, and a positive salary.
- Employee record: full name, email, job title, department, country, annual salary (in the country's local currency), and hire date.

**2. Salary insights** (help the HR Manager understand pay distribution)
- **Organisation overview:** headcount, total annual payroll (USD), median salary (USD).
- **By country:** headcount, and min / max / average / median salary in local currency and in USD.
- **By job title within a country:** headcount and min / average / max salary, to compare like with like.
- **By department:** headcount and payroll cost (USD).
- **Salary distribution:** employee count per salary band (USD), for the whole organisation and per country.
- **Pay for any group:** average, median and range for any mix of country, department and job title, on the Insights page (with a link to the employees behind the numbers) and above the filtered employee list. In local currency for one country, USD otherwise. *Added during the build:* walking through the app showed that a question like "average Engineering salary in the US" had no direct answer from the fixed breakdowns above.

**3. Supporting**
- Multi-currency: salaries are stored in local currency and converted to USD using a fixed exchange-rate table for cross-country comparison.
- Simple login for the HR Manager, because the data is sensitive and the app is deployed publicly.
- Seed script that loads 10,000 realistic, reproducible employees.
- Deployed application and a video demo.

## Deliberately Left Out

| Not building | Why |
|---|---|
| Salary revision history / audit trail | Confirmed during requirement clarification that current salary is sufficient. It is listed as the first future enhancement (an effective-dated salary table). |
| Bulk Excel/CSV import | Confirmed as optional during requirement clarification. The seed script plus web-based management covers the need. It would be the next feature, using a defined template and a row-level error report. |
| Live exchange rates | Confirmed during requirement clarification that fixed rates are acceptable. Live rates add an external dependency with no benefit for this use case. |
| Multiple users, roles & permissions | There is one persona (the HR Manager). Role-based access is unnecessary complexity for now. |
| Bonus, allowances & total compensation | Salary means annual base salary. That keeps comparisons consistent and the model simple. |
| Payroll processing, tax & payslips | This is a salary *data and insights* tool, not a payroll system. |
| Export to Excel/PDF, notifications | Not needed to manage salaries or answer pay questions in the app. |

## Key Decisions
- **One currency per country**, with fixed USD exchange rates kept in one place and their as-of date shown in the UI, so cross-country numbers are comparable and the rates are transparent.
- **Email is the unique identifier** for an employee, which prevents duplicate records.
- **Removing an employee deletes the record.** With history out of scope, archiving would add states without adding value.
- **A defined list of about 10 countries**, matching ACME's locations, keeps the country and currency data consistent.

## Success Criteria
- The HR Manager can find any employee and update their salary in a few clicks.
- Insights pages answer the pay questions above without spreadsheets.
- With 10,000 employees, list and insights pages stay responsive: queries are paginated and aggregated in the database.
- Core domain logic is covered by fast, deterministic tests.
