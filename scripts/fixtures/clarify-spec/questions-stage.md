# Spec: Invoice CSV export

## Ask
> Add a CSV export to the invoices page so finance can pull the monthly numbers.

## Sources checked
- package.json
- README.md
- conversation

## Facts
- Feature: CSV export on the invoices page [stated: "a CSV export to the invoices page"]
- Users: finance [stated: "so finance can pull the monthly numbers"]
- Period: [blank: Q2]
- Columns: [blank: Q1]
- Delimiter: semicolon [derived: README.md:9]
- Test command: npm test [derived: package.json:6]
- File name: [blank: Q3]

## Questions
- Q1 [Columns] Which columns should the file include, in what order? Changes the header row and its test. — not derivable: README.md and package.json name no export columns
- Q2 [Period] Should one export cover a calendar month, any date range, or all invoices? Changes the page controls and scope. — not derivable: the ask says "monthly numbers" but not whether other ranges are needed; README.md is silent
- Q3 [File name] What should the downloaded file be called? Changes the download name and its test. — not derivable: no naming rule in README.md
