# oasdiff 1.46.0, trial of 2026-12-28

Source: <https://github.com/oasdiff/oasdiff/releases/tag/v1.46.0>; `sha256sum -c` of the published checksum file: OK.
No attestation was found. Its four published security notices (external references and git revisions) are all fixed
before 1.46.0.

The files: the OpenAPI document generated from the skeleton API (see [spectral](spectral.md)), with the response fields of
a ping and one optional request field `note` added by hand, because the generated file has no response schema.

```
oasdiff breaking v-base.json v-<change>.json --fail-on ERR
```

| Change | Exit | Named |
|---|---|---|
| Required response field `label` removed | 1 | `response-required-property-removed` |
| Request field `note` became required | 1 | `request-property-became-required` |
| Optional response field added | 0 | no breaking change |
| Optional response field `traceId` removed | 0, also with `--fail-on WARN` | **nothing** |

`oasdiff changelog v-base.json v-removed-optional.json` does name it (`response-optional-property-removed`, level info).
Run `changelog` beside `breaking` and read it: `breaking` fails the build, `changelog` shows what it lets through.

Verdict: pinned. None of our checks sees a change of the API that breaks a client. Two limits: a removed optional field
passes `breaking` without a word, and on the file as the API would produce it today (no response schema) it cannot see any change of
an answer. It is of use from the day a project commits an OpenAPI file with response schemas.

Sends out: nothing was seen in its code or documents, apart from `--open`, which uploads the comparison (encrypted) to
oasdiff.com. Do not use `--open`.
