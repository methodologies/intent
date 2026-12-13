# Intent documentation

You can begin with an outcome people want or with software that
already runs. Work with an agent to describe what matters, relate
it to the code and derive Checks. The records stay with the project
so you can read the result and other agents can continue the work.

## How-to guides

- [Install Intent](how-to/install.md) and connect an MCP host.
- [Work on intent](how-to/work-on-intent.md) to capture an outcome,
  explain existing code, write Checks and review changes to the records.
- [Write code with Intent](how-to/write-code-with-intent.md) to find
  the relevant intent, apply Checks and report the evidence.
- [Read the project in the Portal](how-to/read-the-intent-in-the-portal.md)
  to explore the records, inspect a change or publish a static copy.

## Explore a project

After installation, try these commands in
[Reminders](../examples/reminders/README.md).

```sh
intent checks --list src/reminders/sync.js
intent read blueprint:only-scheduler-fires-reminders:no-second-sender
```

The file doesn't exist yet. A [folder rule](../examples/reminders/intent/description/src/README.md)
selects a Check that reserves sending for the scheduler. A new sync job
could send exactly one alert at the right time and still break that
agreement. Read the Check to see what a reviewer should trace.

[Paint Studio](../examples/paint-studio/README.md) takes you from an
artist's gesture through the document model to the saved drawing.
Compare the pixels a test examines with the parts of the drawing
a change must preserve.

## Explanation

- [How Intent works](explanation/how-intent-works.md) follows a single
  change through the work of writing intent and using it.
- [What a project keeps](explanation/what-a-project-keeps.md) shows
  records from the five layers and the links between them.
- [Checks](explanation/checks.md) explains how a claim can come from
  one record and its evidence from several.

## Instructions for agents

`intent guide` prints [Working on intent](../spec/OPERATING.md).
`intent guide using` prints [Using intent](../spec/USING.md).
[Base](../base/README.md) teaches the judgment both kinds of work
depend on. Start with [Writing a record](../base/writing.md).

## Reference

- [Commands](reference/commands.md) lists arguments, outputs, exit
  codes and writes. [MCP](reference/mcp.md) maps tools to commands.
- [Files](reference/files.md) describes records, links, reports,
  settings and Packs. [Portal](reference/portal.md) describes page
  content, addresses and exports.

The [model](../spec/SPEC.md) defines Intent. The contracts alongside
it settle the exact rules for [projects](../spec/project.md),
[records](../spec/records.md), [Checks](../spec/checks.md),
[relations](../spec/relations.md), [reports](../spec/reports.md),
[currency](../spec/currency.md), [Packs](../spec/packs.md),
[presentation](../spec/presentation.md) and the [Portal](../spec/portal.md).
