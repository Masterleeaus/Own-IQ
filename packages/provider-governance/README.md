# A3 provider governance baseline
Run: node --test packages/provider-governance/policy.test.mjs
Independent implementation informed by Titan Zero shared/zero-runtime/resource-policy.ts (blob 95cb171e302b27abdb17f875a80a4b87007c64c1); no donor code imported. Prices provisional. No live adapters or network calls.
Admission is not authorization or accounting: trusted host must derive consent, provider permissions and atomic quota/budget reservations; never trust UI flags. Registry is metadata and adapter storage, not an execution gate. A1 must integrate a mandatory governed dispatcher before enabling any adapter. Secrets, provider-specific terms review, atomic accounting and CI remain pending.
