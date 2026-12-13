# Packs

A Pack supplies Disciplines for changes to matching paths. Adopt
copies its records and saves the scope in the [project file](project.md#project-file).
Keep a project's own rule in a Blueprint linked to the Discipline by
[`practice`](relations.md#relations-section).

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="release"></a>

## Pack releases

From the model: M329–331.

Read `pack.json` and every regular `.md` file directly in the release
folder whose name does not begin with `.`. Ignore subfolders and all
other entries.

The manifest `pack.json` is a JSON object with exactly three string members.

| Member | Rule |
| --- | --- |
| `name` | Match `^[a-z0-9]+(-[a-z0-9]+)*$`. |
| `version` | Match `^[0-9A-Za-z][0-9A-Za-z.+-]*$`. Compare versions for exact equality. Intent gives them no ordering. |
| `title` | Keep at least one character after trimming. |

```json
{"name": "js-async", "version": "1.2.0", "title": "Asynchronous JavaScript that fails loudly"}
```

Validate the release on its own. Use paths relative to the release
folder. Leave relations unresolved and exclude the records from code.
A release with any error is invalid.

- Report `PACK_MANIFEST` once for a missing or unreadable manifest,
  invalid JSON, a value other than an object or any fault in its members.
- Require at least one record file (`PACK_EMPTY`). Read the files in
  name order. On a repeated ID, report `ID_DUPLICATE` at line 2 of the
  later file and skip its body.
- Apply the [record rules](records.md), including the syntax of Relations
  lines and the ban on Read against in a Discipline
  (`DISCIPLINE_READ_AGAINST`). When the manifest is valid, require each
  ID to name a Discipline of this Pack. Report `DISCIPLINE_ID_PACK` at
  line 2 for another layer, another Pack or an invalid Discipline name.

**Fingerprint.** In file name order, write one line per record file
containing the name, one space and `sha256` of its exact bytes. Join the
lines with LF. Omit the final LF. Prefix `sha256` of that text with
`sha256:`. Exclude `pack.json`. The project file records the name and
version separately.

<a id="adopted-copy"></a>

### The adopted copy

From the model: M329–339.

Adopt copies only the record files into `intent/discipline/<name>/`.
Keep the names and bytes intact. The project file records the release's
name and version, the fingerprint of its records and the globs that
select them. Change a project's use of a Discipline in the project,
leaving the copy intact.

Read the same set of file names as for a release and apply all record
rules. Check the copy against the adoption.

| Condition | Diagnostic | Location |
| --- | --- | --- |
| The fingerprint differs. | `PACK_COPY_CHANGED` | Copy folder |
| The adoption has no copy folder. | `PACK_COPY_MISSING` | Adoption's `name` line |
| No adoption names a direct subfolder of `intent/discipline/` whose name does not start with `.`. | `PACK_NOT_ADOPTED` | That subfolder |

An object with a string `name` equal to the folder name counts for the
last rule even if `PACK_ENTRY`, `PACK_REPEATED` or `GLOB_INVALID`
disqualifies the adoption. Report that fault once on the adoption.

<a id="adopt"></a>

## Adopt

From the model: M257, M329–334.

**Input.** Supply one local release folder `DIR` and zero or more
`--applies GLOB` arguments. Intent reads no change and makes no network
requests.

**Refusals.** Require a project (`NO_PROJECT`), then check the following
in order.

1. Report `ARGS` for a missing folder argument or an invalid glob.
2. Report `ADOPT_RELEASE` when `DIR` fails release validation. List its
   errors.
3. Report `ADOPT_PROJECT` for each error in the project file. Adopt
   rewrites that file, so `FILE_UTF8`, any `PROJECT_*`, `CODE_ROOT_INVALID`,
   `PACK_ENTRY`, `PACK_REPEATED` and `GLOB_INVALID` block the operation.

Errors in other records do not block adoption. Adopting again repairs
`PACK_COPY_MISSING` and `PACK_COPY_CHANGED`.

**Scope and writes.** Supplied globs replace the scope. Keep the first
occurrence of each. With no globs, retain the earlier scope or use an
empty list for a first adoption. When the adoption and copy already match
the release and no glob was supplied, report that nothing was written
and stop.

Copy the release's record files into `intent/discipline/<name>/`.
Remove record files absent from the release and leave all other entries
alone. Save the adoption and its `applies` list in `intent/intent.json`.

**Response.** Print `Adopted <name> <version> (<title>) into
intent/discipline/<name>/: <files>.` Follow it with `Recorded in
intent/intent.json, applying to <globs>.` For an empty scope use
`Recorded in intent/intent.json; it applies nowhere yet: run intent
adopt <DIR> --applies GLOB.`

**Updates.** Compare a prior adoption when the version or fingerprint
changes or the earlier copy differs from its recorded fingerprint.
Read that copy under the record rules, including any faults. Compare
it with the release by ID. Begin with `Updated from <old version>.`

1. Show each nonempty group under `Disciplines added:`,
   `Disciplines removed:` or `Disciplines changed:`. For each change,
   identify a difference in meaning and list Checks added, removed or
   changed by slug. Include an Applied by change alone.
2. If the earlier copy differed, print `The copy differed from its
   release; those edits were replaced.`
3. Use the linked edges from **before** the update to find project
   records naming changed or removed Disciplines. This preserves the
   writers of relations to removed Checks. When there are any, print
   `Project records that name a changed or removed Discipline:` and
   list each distinct writer and relation. Use `<id> practice
   <discipline id>` or the writer ID followed by the `applies` or
   `selects` relation as written without its list marker. End with
   `Reread each and check its links before stamping. A change to Applied by
   alone leaves the stamp hash unchanged.`
