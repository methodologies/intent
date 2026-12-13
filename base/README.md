# Base

A useful record gives someone who missed the conversation enough
understanding to change the software. A Check gives that person a way
to find out whether the change broke something that matters.

Start with [the principles](principles.md) and the page for the work
in hand. With Intent installed, `intent guide principles` and
`intent guide TOPIC` print the same pages.

## Start with the intent or with the code

If you know the outcome people want, [write it down](behavior.md).
Find two cases close enough to confuse, one the project permits and
one it rules out. [Derive a Check](checks.md) from the difference.

If you have working code, [explain it](description.md). Follow a
request through the code to the result a caller sees. Record what
depends on that path and why it works this way, as far as you know.
Compare what you found with what the people responsible for the
software expect. Keep any disagreement visible.

[Writing a record](writing.md) takes a failed import from a vague
request to a complete Behavior and Check. [Follow one failed write](checks.md#follow-one-failed-write)
shows how several records contribute to the evidence for a change.

## Find a page

| Topic | Use it to |
| --- | --- |
| [principles](principles.md) | Decide what you can establish and what needs a person’s judgment. |
| [writing](writing.md) | Write a record someone can find and use without the original conversation. |
| [behavior](behavior.md) | Describe the outcome a person or another system expects. |
| [assurance](assurance.md) | Set out a quality, the conditions that matter and the limits of the promise. |
| [blueprint](blueprint.md) | Explain an agreed structure, the alternatives and the cost. |
| [description](description.md) | Explain code, direct a Check to a file or name the test that applies it. |
| [discipline](discipline.md) | Adopt a Pack or write a practice for one. |
| [checks](checks.md) | Derive a claim and choose evidence that can expose a mistake. |
| [judge](judge.md) | Challenge a Check or decide it against a change. |
| [keeping-true](keeping-true.md) | Investigate a gap, a changed source, a report or a mistake that got through. |

## Put the writing to work

Try `intent checks --list PATH` separately for an existing caller, a new
way into the code and a nearby file you expect to leave alone. Read the
reasons beside the Check. Selecting it through one file can hide a
missing connection to another.

[Operating](../spec/OPERATING.md) guides work on the records.
[Using](../spec/USING.md) guides work on the code. An agent doing both
can apply the existing Checks to its change, report the results and
then use what it learned to improve the records. The [model and
contracts](../spec/SPEC.md) define how Intent works.
