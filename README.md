# Intent

Intent helps you understand and shape the software you build with
coding agents.

Writing code is one of the ways you get to know your software. You
uncover assumptions, weigh tradeoffs and learn how the pieces depend on
each other. As agents take on more of that work, the implementation can
grow much faster than your understanding of it.

With Intent, you and your agents develop a written account of the
software alongside the code. It brings together what you mean to build,
the reasoning behind the design and how the software actually works.

## The intent behind the software

That account lives in your repository as linked Markdown records under
`intent/`. You can read it in the [Portal](docs/how-to/read-the-intent-in-the-portal.md),
follow an outcome to the code that delivers it, or start with a file
and trace it back to the intent it serves.

**Behaviors** describe the outcomes people expect. **Assurances** set
the standards for qualities such as reliability, speed and privacy.
**Blueprints** record the structure you chose and the alternatives you
ruled out. **Disciplines** capture the practices you adopt across projects.

**Descriptions** bring the implementation into view. The agent that
wrote the code can explain how it works, why it chose that approach and
what other parts of the system rely on. You can see where the software
differs from what you had in mind and decide which details future
changes should preserve.

## Checks

As you capture the intent behind your software, you also derive
**Checks** to protect it in the implementation.

An agent can write code and tests that agree on the same mistake.
A Check draws its expectations from the project’s intent. It states a
claim about the software and identifies the evidence that would refute it.
It lives in the passage that gives it meaning, in any of the five layers.

A good Check catches a plausible mistake while leaving room for the
different ways of getting it right. It can outlive both the code it
examines and the test that first applied it.

## As the software changes

An agent picking up a task can find the intent behind the files it
expects to edit. Afterward, Intent lists the Checks it selected for
the changed files and explains why. The agent applies them through tests
or judgment and reports what the evidence showed and what remains
unknown.

Some mistakes take your knowledge of the project to spot. Once you
explain one, you and your agent can clarify an expectation, strengthen
a Check or improve the test that applies it. The next agent has a way
to catch the same mistake, even if it took no part in the conversation.

## Get started

Install with Node.js 22.23.2 or later. Intent has no runtime dependencies.

```sh
npm install --global @methodologies/intent
```

Run `intent start` at the root of a new or existing project. You can
begin with an outcome you want or with code you already have.

- `intent guide` gives an agent the [guide to writing intent](spec/OPERATING.md).
- `intent guide using` gives it the [guide to working from intent](spec/USING.md).
- `intent portal` prints a local address where you can explore the project.

## Further reading

- [Installation and MCP setup](docs/how-to/install.md)
- [Documentation](docs/README.md) and [the model and contracts](spec/SPEC.md)
- [Base](base/README.md) on writing records and challenging Checks
- [Reminders](examples/reminders/README.md) and [Paint Studio](examples/paint-studio/README.md)

## License and policies

Choose [CC0-1.0 or 0BSD](LICENSE). Read the full
[CC0-1.0](LICENSE.CC0-1.0) and [0BSD](LICENSE.0BSD) texts.
[Third-party material](THIRD_PARTY.md) retains its own terms.
See [Contributing](CONTRIBUTING.md) for feedback and
[Security](SECURITY.md) for data access and reporting a problem.
