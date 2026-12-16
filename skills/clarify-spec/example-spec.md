# Spec: Invoice CSV export
repo: acme/invoices-app @ 3f2c1ab · source: conversation · checked: 2026-12-15

## Ask
> Add a CSV export to the invoices page so finance can pull the monthly numbers.

## Sources checked
- package.json
- README.md
- conversation

## Facts
- Feature: CSV export on the invoices page [stated: "a CSV export to the invoices page"]
- Users: finance [stated: "so finance can pull the monthly numbers"]
- Period: one calendar month per export [answer: Q2]
- Columns: invoice number, customer, issue date, total, status [answer: Q1]
- Delimiter: semicolon [derived: README.md:9]
- Test command: npm test [derived: package.json:6]
- File name: invoices-YYYY-MM.csv [delegated: Q3]

## Questions
- Q1 [Columns] Which columns should the file include, in what order? Changes the header row and its test. — not derivable: README.md and package.json name no export columns
- Q2 [Period] Should one export cover a calendar month, any date range, or all invoices? Changes the page controls and scope. — not derivable: the ask says "monthly numbers" but not whether other ranges are needed; README.md is silent
- Q3 [File name] What should the downloaded file be called? Changes the download name and its test. — not derivable: no naming rule in README.md

## Acceptance criteria (green-check)

### Green means
`npm test` passes, including the new export tests, and the existing invoice list tests pass unchanged.

### Requirements
- An Export CSV button on the invoices page downloads the chosen month's invoices [stated: "a CSV export to the invoices page"]
  check: `npm test -- invoices-export.test.ts -t "downloads chosen month"`
  play: input
- The header row is: invoice number;customer;issue date;total;status [answer: Q1]
  check: `npm test -- invoices-export.test.ts -t "header row"`
  play: input
- Fields are separated by semicolons [derived: README.md:9]
  check: `npm test -- invoices-export.test.ts -t "semicolon delimiter"`
  play: input
- The file is named invoices-YYYY-MM.csv for the chosen month [delegated: Q3]
  check: `npm test -- invoices-export.test.ts -t "file name"`
  play: input

### Must not change
- Invoice list behaviour [derived: README.md:12]
  check: `npm test -- invoices-list.test.ts`

### Working hypotheses
- Reuse the invoice list query for the export (may change without asking)

### Check location
CI job `test` runs `npm test`; the export tests are written before the code and are outside the build agent's write scope.

## In scope
- Export button and CSV download for one calendar month [answer: Q2]

## Out of scope
- Custom date ranges and all-time exports [answer: Q2]
- Formats other than CSV [stated: "a CSV export"]

## Sign-off
Fingerprint: 7e0f2c370282
Delegated shown: Q3 = invoices-YYYY-MM.csv
Approved: "approve 7e0f2c370282" (owner; conversation, or link to the owner's PR or review approval)
