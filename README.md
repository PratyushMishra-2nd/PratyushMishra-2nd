<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/plate-00-title-dark.svg">
  <img alt="Service Manual — works maintained by P. Mishra, 2024–2026. Drawing PM-SM-0001, revision F. Stamped: controlled copy, not for public distribution." src="assets/plate-00-title-light.svg" width="880">
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/plate-01-arrangement-dark.svg">
  <img alt="Plate I — general arrangement, exploded isometric. A main assembly in six parts, with five satellite assemblies." src="assets/plate-01-arrangement-light.svg" width="880">
</picture>

| № | Assembly | Material | Service |
|---|---|---|---|
| `01` | Operations backend | Java · Spring · versioned migrations | Restricted |
| `02` | Operations console | React · TypeScript · data grids | Restricted |
| `03` | Field application | React Native · Expo | Restricted |
| `04` | Scheduled workers | Reconciliation · notification | Restricted |
| `05` | Ledger bridge | Accounting system sync | Restricted |
| `06` | Telephony interface | SIP · predictive dialer | Restricted |
| `07` | Agent tooling | CLI agents · browser automation | Public |
| `08` | Retrieval systems | RAG over document corpora | Public |
| `09` | Search infrastructure | Distributed suggestion service | Public |
| `10` | Fundamentals | Low-level design · patterns | Public |
| `11` | Instrumentation | Codebase graph — AST, communities | Public |

<sub>Assemblies `01`–`06` are one system, maintained under agreement. What they do is public. What is inside them is not.</sub>

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/plate-04-tolerances-dark.svg">
  <img alt="Plate IV — tolerances measured against limit. Out of tolerance in three of five specifications." src="assets/plate-04-tolerances-light.svg" width="880">
</picture>

---

### PLATE V · SERVICE BULLETINS

<details>
<summary><b><code>SB-01</code></b> — Bulk actions stop where consequences begin</summary>

<br>

| | |
|---|---|
| **Condition** | A status could be changed one row at a time. Operators were making the same edit forty times. |
| **Decision** | Row selection with a bulk action bar, offering only the transitions that are reversible. |
| **Rejected** | Offering every transition. One of them stamps an audit trail and opens a downstream process, so it stays a single-record act. The bar says why, and the server refuses it too — a disabled button is not a rule. |

</details>

<details>
<summary><b><code>SB-02</code></b> — Retry budgets are spent on attempts, not successes</summary>

<br>

| | |
|---|---|
| **Decision** | A retry budget is charged on the attempt, not the outcome. A number that never connects still costs the caller. |
| **Rejected** | Charging only successful connections. Reads as generous, produces an unbounded queue against dead records. |

</details>

<details>
<summary><b><code>SB-03</code></b> — A merged index is a stale index</summary>

<br>

| | |
|---|---|
| **Condition** | Incremental updates to a code graph merge and never prune. After a rename both spellings survive, and half the nodes point at paths that no longer exist. |
| **Decision** | Delete and rebuild from the AST. No model call, no key, cache and labels kept. |
| **Rejected** | A force flag. It waives the fewer-nodes-than-before guard; it does not remove the stale nodes, which is the actual fault. |

</details>

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/plate-06-sequence-dark.svg">
  <img alt="Plate VI — sequence, tightening order. Seven steps in a crossing pattern. Out of order, the part warps." src="assets/plate-06-sequence-light.svg" width="880">
</picture>

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/plate-07-seam-dark.svg">
  <img alt="Plate VII — section through a boundary. Inside are names you chose; outside are names others depend on." src="assets/plate-07-seam-light.svg" width="880">
</picture>

Every system has one of these. On one side, names you picked and can still change. On the other,
names something else already depends on — another service, a stored setting, a contract someone
signed against. A rename is a commit on the left and an outage on the right. The seam is where
half-finished renames live, and leaving one half-finished on purpose is a decision worth writing
down, so nobody later finishes it for you.

---

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/plate-08-restricted-dark.svg">
  <img alt="Plate VIII — restricted data. Categories are published, contents are not." src="assets/plate-08-restricted-light.svg" width="880">
</picture>

---

### PLATE IX · KNOWN DEFECTS

- Data layers that import presentation concerns. Three sites, logged, scheduled, not yet fixed.
- Two subsystems doing the same job under different names. They should be one.
- A vendor SDK initialised from five places that should not know it exists. One owner is the fix.
- Documentation that is right on the day it is written. This sheet included.

---

<sub>`PM-SM-0001` · Rev F · supersedes Rev E · issued 2026-08-29 · sheet 09 of 09<br>
Drawn by the maintainer of record. Plates generated from <code>tools/build-plates.js</code> — one geometry definition, two inks.<br>
No client, employer or system is named. Do not scale from drawing.</sub>
