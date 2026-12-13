# What a record was read against

A record's stamp identifies the sources its author last examined.
Drift compares the stamp with those sources, Stamp records a reread and
Follow updates paths after code moves. Gaps identifies missing work.
Review compares records with a Git base.

In each citation, `M<n>` is line n of
[SPEC.md](SPEC.md). Sections with additional rules identify them explicitly.

<a id="read-against"></a>

## The Read against section

From the model: M71–73, M311–316.

Intent writes the stamp in a record's Read against section. Ignore
blank lines and trailing white space. Each remaining line has this form.

```text
- <source> sha256:<16 lowercase hexadecimal characters>
```

Read the source from immediately after `- ` to the last ` sha256:`.
Preserve spaces in that span. Require a record ID, Check ID or project
path. Report `READ_AGAINST_LINE` and skip a malformed line or a source
already read. Apply the same rule to headings of levels 3 through 6
other than Check headings.

A Discipline has no sources. Report `DISCIPLINE_READ_AGAINST` at each
Read against heading in a Discipline and still read its lines.

<a id="stamps"></a>

## Stamps

From the model: M311–322.

Use the record's written relations, including unlinked ones. A missing
covered file remains a source. An `applies` line with `APPLIES_FOLDER`
still names its Check.

Collect sources in this order. Keep the first occurrence of each.

1. For a file Description, take its placement path.
2. Take `covers` targets in line order.
3. Take the remaining targets in line order. Use the record ID for
   `serves`, `follows`, `keeps`, `bounded by`, `bounds` and `practice`.
   Use the Check ID for `applies` and `selects`. Skip `bounds the whole
   product` because it names no source.

| Source | Current hash | No current hash when |
| --- | --- | --- |
| Code file | `short` of its exact bytes | No regular file occupies the path |
| Record ID | Meaning hash | The record is unknown |
| Check ID | [Check hash](checks.md#hash) | The reader could not read that Check |

**Meaning hash.** Keep the text of the record separate from the Checks,
relations and stamp. An edit confined to a Check leaves the meaning hash
unchanged.

1. Take the record's lines from line 4 to the end.
2. Remove the lines of every Check block, from its heading to the line before
   the next heading of any level, including blocks whose Check is unread.
   Remove each Relations and Read against section from its heading
   to the line before the next level-2 heading or the end.
3. Remove white space from the end of each line.
4. Remove blank lines at the start and the end, and replace each run of two or
   more blank lines with one empty line.
5. Join the lines with LF, with no LF after the last.

The meaning hash is `short` of that text.

**Writing the stamp.** Require a current hash for every source. Keep
all lines before the first Read against heading, however spelled, or
the entire record when the section is absent. Remove trailing blank
lines. Append a blank line, `## Read against`, another blank line and
one `- <source> sha256:<current hash>` per source in order. Use LF
between lines and after the last. Skip the write if the bytes already
match.

**Drift.** A record without a Read against section is `never stamped`
if it has sources. With neither a section nor sources, omit it from
the comparison. The presence of a section, even an empty one, counts
as a stamp.

For a stamped record, visit current sources in order. Report the first
applicable difference per source.

| Difference | Code file | Record | Check |
| --- | --- | --- | --- |
| No stamp line | `not in its stamp` | `not in its stamp` | `not in its stamp` |
| No current hash | `missing` | `no longer exists` | `no longer exists` |
| Different hash | `changed` | `its meaning changed` | `the Check changed` |

Then visit stamp lines in order. For each source absent from the
current list report `stamped but no longer a source`. No differences
means the record's sources are unchanged.

<a id="drift-and-stamp"></a>

## Drift and Stamp

From the model: M318–322.

Run `drift` to find records that need attention. After a full reread,
`stamp` records the sources the author compared. Neither operation can
verify the reread.

<a id="drift"></a>

### Drift

From the model: M253, M318.

Drift accepts zero or more record IDs. With none, compare all known records.

**Returns**, in this order:

1. `Sources changed under <c> records; never stamped: <n>; unchanged: <u>.`
2. `Changed:` each record whose drift is not empty, by ID: `  <id>  <title>`,
   then, indented 4 spaces, each change as `<source> <change>`; a code file
   that is missing adds `(if it moved, run intent follow)`.
3. `Never stamped:` each record with sources and no Read against section, by
   ID.
4. When a record is listed, an empty line and the line `Reread each against
   what changed, edit it where it no longer holds, then: intent stamp <id>`.
5. The closing limits: `Not covered:` for IDs that name no record, including a
   Check ID, with the record that holds it; `Could not read:`; and `Not
   checked:` `whether the reread a stamp records happened`.

**Limits and refusals.** Drift compares current files with stamps
without consulting Git history. It writes only the index. A damaged
but known source record contributes the meaning hash of the parts read.
An unknown record supplies no hash. Refuse with `NO_PROJECT` or `ARGS`
for an argument shaped as neither a record ID nor a Check ID.

<a id="stamp"></a>

### Stamp

From the model: M254, M319–320.

Stamp requires a project (`NO_PROJECT`) and at least one record ID
(`ARGS`). Check every ID before writing. For each invalid ID give the
first applicable refusal below. Any refusal prevents all stamp writes.

| Condition | Code |
| --- | --- |
| The ID names a Check by form. | `STAMP_NOT_RECORD` |
| The argument has no record ID form. | `ARGS` |
| The record is unknown. | `ID_UNKNOWN` |
| The record is an adopted Discipline. | `STAMP_DISCIPLINE` |
| The record has no sources. | `STAMP_NO_SOURCES` |
| A source has no current hash. Name each missing source. | `STAMP_SOURCE_MISSING` |
| The record has multiple Read against sections or one followed by another section. | `STAMP_SECTION` |

**Writes.** [Stamp each record](#stamps) once. Use the sources its
relations supply even if the body has other errors. Stamp reads no
change from Git.

**Response.** For each write, print `Wrote <file>, section Read against:`
and indent its stamp lines by two spaces. Otherwise print `<file>
unchanged: its stamp already matches its sources.` End with the following
reminder.

```text
This records that each record was reread against its sources as they are now. Nothing checks the reread: stamp only a record you reread in full.
```

<a id="follow"></a>

## Follow

From the model: M255, M324–325.

Follow takes no arguments. Require a Git working tree (`CHANGE_NO_GIT`)
that allows the project (`CHANGE_IGNORED`). When there are moves to
investigate and Git fails to
list untracked paths or to compare against an existing HEAD, refuse with
`CHANGE_READ` before moving anything.

**What it follows.** The missing paths are each place of a file Description
that is not a regular file, each `covers` target that is not one, and each
place of a folder Description that is not a folder. For each missing file
path `P`, the new path is found by the first of these that gives one:

1. `git diff -M --name-status --relative HEAD` reports `P` renamed to `Q`.
2. `P` exists at HEAD and not in the working tree, and exactly one path `Q`
   that `git ls-files --others --exclude-standard` prints has, by
   `git hash-object`, the blob of `P` at HEAD.
3. `P` does not exist at HEAD: in the most recent commit `C` that changed
   `P`, `git diff -M --name-status --relative C^ C` reports `P` renamed to `Q`;
   when `Q` is missing too, this is repeated from `Q`, at most 10 times.

A missing folder `F` moved to `G` when every file under `F` at HEAD moved by
these rules to the same path relative to one folder `G`. When no file remains
under `F` at HEAD, use the files under `F` just before the commit that removed
the last of them.

Follow compares [project paths](project.md#paths) exactly. The file
`[id]/plain.js` has its own history even if `i/plain.js` changed more
recently. In a folder listing, `café.js` has the same name as in the
rename, whatever quoting Git uses to display it.

**Which moves resolve.** Check the whole set before the first write. Give
one reason for each missing path that cannot move.

1. If the same missing path stands for both a file and a folder, leave
   both unresolved and report the path once. Otherwise a file needs one
   new project path naming a regular file. A folder needs
   one new folder, which may be the project root. Report no rename, a split
   or copy to several paths, or a merge of several paths into one. Exclude
   `intent/` and its contents. If a Description already occupies the new
   place, name it.
2. Every rewritten [`covers` line](relations.md#relations-section) must read
   back with exactly the new target. Interior spaces in a name survive. A
   leading or trailing space on the whole path does not.
3. A placed Description needs a [readable destination](records.md#descriptions).
   A file renamed to `README` cannot take its own Description there. If the
   file is only covered, its `covers` and stamp lines can follow the rename.
   If it has its own Description too, leave all three in place.
4. Among the remaining proposals, if two need the same Description file,
   or one needs a file where another needs a folder, neither resolves.
   This includes names the file system treats as the same entry, even
   when their spelling differs.
   For example, files moved to `x` and `x.md/y` would need
   `intent/description/x.md` as both file and folder. Sharing a folder is fine.

An unresolved move leaves its placement, covered path and stamp source
unchanged. Apply the other moves, including those affecting the same record.

**Writes.** For a resolved move from `P` to `Q`, move any placed
Description to the corresponding path for `Q`. Create the folders it
needs and remove folders the move leaves empty under
`intent/description/`. Rewrite each `covers P` in any Description as
`covers Q`. Change every Read against source `P` to `Q` and keep its
hash. This lets Drift detect an edit that accompanied the move.
Preserve every other byte and every ID.

**Returns**, in this order:

1. `<m> Descriptions moved, <c> covered paths updated, <u> moves could not be
   resolved.` With nothing missing, the answer is the one line `Nothing to
   follow: every Description's code is where it is placed.`
2. `Moved:` each as `<id>: <old file> -> <new file>`; `Covered paths
   updated:` each as `<file>:<line>: covers <P> -> covers <Q>`; `Could not
   resolve:` each as `<P>: <reason>`.
3. An empty line; when a move could not be resolved, the line `Read the new
   code and decide which Description explains which file: move the text that
   still holds, create Descriptions with intent create description <path>, and
   delete a Description whose code is gone.`; then the line `Each record keeps
   its ID, so every relation that names it still holds. Code that moves is
   often edited too: run intent drift next.`

**Outcome.** Give findings for any unresolved move and an answer
otherwise. `NO_PROJECT` and `ARGS` still apply. Move a placed Description
even when its body has errors. Leave a file with no known record in
place. Follow uses the Git history above independently of a change base.

<a id="gaps"></a>

## Gaps

From the model: M252.

Gaps takes no arguments. List each group in full, in this order.

1. `<u> code files nobody explains, <p> Behaviors and Assurances with no
   Check, <k> Checks nothing applies, <d> Descriptions with no relation.`,
   with `1 Behavior or Assurance with no Check` for one.
2. `Code nobody explains:` each code file that is not explained, followed by
   two spaces and `intent create description <path>`. A folder that is a code
   root or under one, other than the project root, whose code files at any
   depth are two or more and all unexplained, is listed once instead of its
   files, as `<folder>/ (<n> files)`, at the highest such folder, followed by
   two spaces and what would explain them, ending with the command for its
   first file in path order: `each needs its own Description, or a covers line
   in one Description of <folder>/; for the first: intent create description
   <first file>`, or, when a Description is placed at the folder, `each needs
   its own Description, or a covers line in <its id>; for the first: intent
   create description <first file>`. A folder Description explains only the
   files it covers, so creating one explains none of them until it has a
   `covers` line for each. Items are in path order, a folder by its own path.
3. `Behaviors and Assurances with no Check:` each Behavior and Assurance with
   no Check that is read, by ID, as `<id>  <title>  intent read <id>`.
4. `Checks nothing applies:` each Check that is read whose kind is `none yet`
   or `not stated`, or that states `test` with no `applies` on it in force,
   by ID, as `<check id>  <none yet, not stated or test, but no test
   Description applies it>  intent read <check id>`. Judgment Checks are
   applied by judgment and are not listed.
5. `Descriptions that relate to nothing:` each Description with no edge from
   it (see [relations.md §model-edges](relations.md#model-edges)): no linked `serves`, `follows`, `keeps`,
   `selects` or `applies` relation, by ID, as `<id>  <title>  intent read <id>`.
6. An empty line and the line `This is work nobody has done. Decide with the
   person what comes first, and never invent a relation or a Check to empty a
   list.`
7. The closing limits, with `Not listed:` `whether existing intent is right;
   intent drift lists what changed under each record`.

Gaps reads no change and writes only the index. It reports what it can
read, listing errors under `Could not read:`. Refuse with `NO_PROJECT`
or `ARGS` for any argument.

<a id="review"></a>

## Review

From the model: M145–150, M219–224, M235–239, M251.

**Base.** Use `--base REV` when given. Otherwise follow the
[change rules](relations.md#change).

**Scope.** Take `<prefix>` exactly as
`git -C <root> rev-parse --show-prefix` prints it, removing only the final LF.
At the top of the repository it is empty. In a nested project, a leading
space or colon belongs to the folder name. Review lists the entries with
`git -C <root> --literal-pathspecs ls-tree -r -z --full-tree <base> -- <prefix>`,
using `.` for the empty prefix and leaving out modes `120000` (symbolic links)
and `160000` (submodules). List the entire project because `applies` depends on both the
Check's declared method and the test file at the base.

**Reading the base.** Strip `<prefix>` from the listed name to get
`<path>`. Infer folders from file paths. Under each layer folder, read
`.md` files with no component starting with `.` below `intent/`.
Fetch each needed file with `git -C <root> show <base>:<prefix><path>`
and reuse its bytes throughout the comparison.

Apply the record rules at the base. Skip the adopted-copy checks and
the rules for `DESCRIPTION_PLACE`, `DESCRIPTION_CODE_MISSING`,
`COVERS_MISSING`, `APPLIES_TEST_MISSING`, `CODE_ROOT_MISSING`,
`FILE_UNEXPECTED`, `FILE_SYMLINK` and `CODE_NAMES_ID`. Compare with
working-tree records by ID. Refuse with `CHANGE_READ` if the prefix,
listing or any required file cannot be read. A failed read cannot
establish a removal.

**Returns**, in this order:

1. `Intent at <base> against the working tree: <a> records added, <r>
   removed, <c> changed.`
2. `Project file:` each change to `name`, a code root added or removed, and
   each adoption added, removed, or changed in version, fingerprint or globs.
3. `Added:` each record known now and not at the base: its line, its Checks'
   slugs, and its relations.
4. `Removed:` each record known at the base and not now: its line, with its
   file at the base, and `related from:` the records known now that would
   have an edge to it were it there, by ID: each record with a relation, other
   than `bounds`, whose target is its ID and whose verb names its layer, or,
   for `applies` outside a folder Description or `selects` in one, a Check
   it held at the base;
   and each Behavior named by one of its own `bounds` relations at the base.
5. `Changed:` for records known on both sides whose file differs, in
   ID order. Print the record line, then the applicable details below,
   each on its own line.
   - `moved from <file at the base>`, `title:` and `summary:`, with old
     and new values for the latter two.
   - For each prose section by name, print `section "<name>": added`,
     `removed` or `changed`. Name the lead `(before the first section)`.
     For a change, follow with a line diff using `- <line>` and `+ <line>`.
   - For each Check by slug, print `Check <slug>: added`, `removed` or
     `changed`. Show changed fields as `<field>: <old> -> <new>`.
     Represent an empty value by `(none)`.
   - Show `relation added: <line>`, `relation removed: <line>` and
     `stamp rewritten` for a changed Read against section.
   - Print `reconsider` for each unchanged Check whose record title,
     summary or protected section's prose changed, or which moved
     between sections. Ignore blank lines and trailing white space for
     this comparison. Name the Check and section. For a move, name both
     sections, using section numbers for repeated headings as in the
     [report basis](reports.md#basis). Include these Checks in the affected
     records and strength review below. The prompt asserts no change to
     their fields or hashes.
   - Under `read against it:` show the records whose stamps name this
     record or one of its changed or removed Checks when the meaning or
     a Check changed. Under `related from:` show records with an edge to
     it. For each changed or removed Check, show the Descriptions whose
     `applies` was in force at the base or is in force now. Use the label
     `applied by:`.
6. `Dangling references:` every `RELATION_TARGET_MISSING`,
   `APPLIES_CHECK_MISSING` and `SELECTS_CHECK_MISSING` in the working tree.
7. `For a judge of each new or changed Check's strength:` followed by
   `intent read <check id>` for each eligible Check. Exclude Check IDs
   in the `discipline` layer. Review reports Pack updates under
   `Project file:` and by record. Pack authors own those Checks.
8. An empty line and the line `Put this before the person who judges what
   the changes mean. Nothing here says that a change is right, and nothing
   records who judged it.`
9. The closing limits, and `Not judged:` `what each change means, and whether
   it is right: that is the person's to judge`.

Review writes only the index. It can refuse with `NO_PROJECT`, `ARGS`
or a refusal from the change rules. Compare the readable parts of each
side and list both sides' errors under `Could not read:`.
