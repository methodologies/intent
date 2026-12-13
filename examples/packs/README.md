# Adopt the store error practice

[Reminders](../reminders/README.md) adopts the [js-async 1.0.0 release](js-async/)
for files under `src/`. Its single Discipline asks whether a store
error reaches code that can tell the person what happened.

To repeat the adoption, run the following command from a disposable
copy of `examples/reminders` with the sibling `packs/` folder in place.

```sh
intent adopt ../packs/js-async --applies 'src/**'
```

The quotes keep the shell from expanding the pattern. Run
`intent checks --list src/reminders/sync.js` to see the Discipline's
Check on a proposed file.
