# Writing a record someone can use

Write the sentence you want the next person changing the code to find.
Then ask what a plausible mistake would look like to someone using the
software. The answer gives you a first Check.

“Handle bad imports gracefully” leaves a choice to the implementer.
Should the importer keep good rows or reject the file? A team that
relies on partial imports and a team that relies on safe retries need
opposite answers. Ask the person who owns the decision. Give them a
file with one good row and one bad row and ask which names they expect
to see when they reload the list.

## Separate the decision from what you found

Suppose each member has a name and an email address. The owner says a
missing address rejects the file. After any rejected import, reloading
must show exactly the members and details saved before. You reproduce
a bug. The page shows an error, but reloading reveals the first row.
Someone suggests wrapping the import in a transaction.

| What you learned | Where it belongs |
| --- | --- |
| The owner expects the same saved members on reload. | Write the outcome in a Behavior. Derive its Check there. |
| The importer writes each row before reading the next. | Verify the path in the code and explain it in a Description. Name the caller and the visible consequence. |
| The first row survived this refusal. | Record the input and the observation in the report for the change when you apply the Check. Give the finding to the person fixing the bug. |
| A transaction could prevent that result. | Keep it as a proposal. A Blueprint records a structural decision the project has made. |
| Nobody said whether another session may see rows during the import. | Leave that question open. Ask when the answer would change the work. |

A Description can explain a defect without giving permission to keep
it. A proposed remedy can be good without becoming a constraint on
every future solution.

## Give the next reader a way in

Use the words someone would put in a task, a search or a bug report.
Put the subject in the title and the deciding fact in the first
paragraph. Read that paragraph without the heading. “This makes the
operation safe” leaves the reader guessing. “If a member import fails,
reloading shows the same saved members as before” tells the reader
where to look and what they should see.

`intent fetch` matches words in titles, summaries and Check Claims. It
starts from matches scoring at least half the highest score and follows
relations. `intent search` also looks in the prose sections. Use it to
find details before creating another record. Keep the ID when improving
the wording. Existing links depend on it.

## Write the smallest case that shows the difference

To try the example, start in an empty folder. In an existing project,
look for the Behavior first.

```sh
intent start
intent create behavior Rejected member imports
```

Open `intent/behavior/rejected-member-imports.md`. Keep the header and
title that Create wrote. Complete the file as follows.

```markdown
---
{"id":"behavior:rejected-member-imports"}
---
# Rejected member imports

If a member import fails, reloading the list shows the same saved
members and details as before the import.

## Outcome

A row with no email address makes the importer reject the whole file.
After the rejection, reload the member list. No row from the file has
added, removed or changed a member.

### Check valid-row-before-error

**Claim.** When the second row lacks an email address, the importer
rejects the file and reloading shows the original members unchanged.

**Holds when.** The importer reports rejection and a fresh read returns
exactly the names and addresses saved before the attempt, as Outcome
requires.

**Fails when.** The importer accepts the file, keeps the first row,
clears the list or changes a saved name or address.

**Evidence.** Begin with one member, Ari, and save a copy of the list.
Import Bo with a valid address followed by Cy with a blank address.
Read the result of this attempt. Reload from storage and compare the
full list with the saved copy.

**Limits.** This case leaves successful imports, other validation
errors and what a second session sees during import unexamined.

**Applied by.** test

## Edge cases

If a valid row comes before the error, that member must also be absent
from the reloaded list unless they were already a member.

## Relations
```

Keeping Ari exposes a fix that clears the list on error. Giving Bo a
valid address first exposes a fix that stops at the error but leaves
earlier writes in place. Comparing the names and addresses catches a
replacement that leaves the count unchanged. Reading the result of
*this* attempt keeps yesterday's error message from passing today's test.

A transaction and a separate validation pass can both satisfy Outcome.
A Check demanding a transaction would reject one of them without a
decision to justify it. An importer that refuses **every** file can
also pass. Ask which file must succeed. Put the answer and a separate
Check in the Behavior once that case is settled.

## Use other records to improve the observation

Start with the sentence above the Check that warrants each demand.
Then follow a real path through the project. Let each layer answer
its own question.

- In the [Description](description.md), find the code that reloads
  members. If the screen can show cached data, arrange a fresh read.
  Say in the test file's Description which read the test actually uses.
- In a [Blueprint](blueprint.md), look for an agreed write path.
  If only the member service may save rows, trace other callers. A
  correct list after one import cannot establish who wrote it.
- In an [Assurance](assurance.md), look for a promise about concurrent
  readers. If it rules out partial visibility, try a second session
  after the first row and before rejection. A clean reload afterwards
  cannot settle that question.
- In an adopted [Discipline](discipline.md), look for a practice about
  handling errors. Check its scope and allowed exceptions before applying
  it to the importer. Leave the Pack copy intact.

Write the connection in the direction the [relation](../spec/relations.md#relations-section)
allows. Link the importer's Description to the Behavior with
`- serves behavior:rejected-member-imports`. A folder Description can
select just this Check for JavaScript files in its `readers` subfolder with
`- selects behavior:rejected-member-imports:valid-row-before-error for readers/**/*.js`.
Try the pattern on a relevant path and on a nearby path you mean to
exclude. Narrow it if it selects unrelated code. Explain individual files
by placement or `covers`. Reserve `applies` for a named test that decides
the whole Check.

## Read it back as the person changing code

```sh
intent validate
intent fetch member import
intent checks --list intent/behavior/rejected-member-imports.md
intent read behavior:rejected-member-imports:valid-row-before-error
```

The example gives one record and one Check. The method is `test`, and
no test is named. Selecting the Behavior file shows that the Check is
there. To verify that an edit to the importer selects it, try
`intent checks --list` with the actual code path on its own. Read the
reason beside the Check.

Give the Check and its record to [another reader](judge.md). Ask them
for a mistake that would pass and a permitted solution that would fail.
A name on a report cannot answer either question.

In a change report, replace instructions with observations. “Reload
and compare” belongs in Evidence on the Check. A useful failure report
says “The importer rejected row 2. After reload the list held Ari and
Bo. Before import it held only Ari.”

If the reload read a cache and you could not inspect the saved list,
say so. When no other observation decides the claim, report
`did not decide`. If you never ran the test, report `not applied`
and give the reason.
