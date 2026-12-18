# Child Data Protection & Ethical Monetization

**Trace**: code `src/events.ts`, `src/parentDashboard.ts` · REQ-021, REQ-025

The Child Protection & Ethical Monetization subsystem enforces compliance with the Children's Online Privacy Protection Act (COPPA), General Data Protection Regulation (GDPR) child safety rules, and Egyptian Personal Data Protection Law (Law 151 of 2020), while establishing an ethical commercial firewall isolating all in-app transactions.

## Child Privacy Invariants (COPPA & GDPR)

- **Zero-PII Data Quarantine**: Child profiles contain no tracking pixels, advertising identifiers (IDFA / GAID), or third-party behavioral analytics SDKs.
- **Local-First Processing**: Speech recordings are analyzed on-device; any transient cloud buffer is encrypted in transit (TLS 1.2+) and at rest (AES-256), retained <= 30 days, and purgeable on demand.
- **Immediate Right to Erasure**: Parent data deletion requests immediately purge local relational database records and schedule cloud purge within 30 days.
- **No Unmoderated Communication**: Chat rooms and public user-generated content are strictly prohibited on child profiles.

## Ethical Monetization Perimeter

- **Parent Gate Purchase Barrier**: Every subscription, tier upgrade, or collectible purchase flow resides strictly behind the adult arithmetic challenge gate.
- **Child Advertising Ban**: Child profiles are guaranteed 100% free from third-party commercial advertisements, sponsored placements, and manipulative upsells.
- **Transparent Terms**: Plain-language disclosures of subscription periods, billing dates, and easy cancellation instructions.

## Interface Contract

### Key Types (`src/parentDashboard.ts`, `src/events.ts`)
```typescript
export interface ChildConsentRecord {
  profileId: string;
  parentVerifiedAt: number;
  consentScope: 'local_only' | 'anonymous_sync';
  dataPurgeRequested: boolean;
}

export interface PurchaseVerificationPayload {
  token: string;
  itemId: string;
  priceFormatted: string;
  parentGatePassed: boolean;
}
```

### Exposed APIs
- `verifyParentConsent(profileId: string, challengeToken: string): boolean`: Validates parental consent before enabling cloud features.
- `purgeChildData(profileId: string): Promise<void>`: Immediately deletes local relational records, attempts, and memory cards for the profile.
- `initiatePurchaseFlow(payload: PurchaseVerificationPayload): Promise<boolean>`: Validates parent gate signature before invoking platform app store billing sheet.
