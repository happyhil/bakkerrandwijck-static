# bakkerrandwijck.nl — afscheidspagina

Statische landingspagina die uitlegt dat Bakkerij Randwijck is gesloten en
bezoekers doorverwijst naar [De Boterkoekbroers](https://deboterkoekbroers.nl).

- **Frontend:** Vite + React + TypeScript (`frontend/`)
- **Hosting:** S3 (privé) + CloudFront, AWS-regio **eu-west-1** (cert in
  us-east-1 — vereist door CloudFront)
- **IaC:** AWS CDK v2 in TypeScript (`infra/`)
- **CI/CD:** GitHub Actions met OIDC (geen long-lived secrets)

## Lokaal draaien

```bash
cd frontend
npm install
npm run dev
```

## Eenmalige bootstrap

### 1. AWS-credentials

Zorg dat je shell credentials heeft voor het juiste AWS-account (bijv. via
`aws sso login` of `AWS_PROFILE`).

### 2. GitHub-org instellen in `infra/cdk.json`

Open `infra/cdk.json` en vervang `"githubOrg": "REPLACE_ME_ORG"` door je
GitHub-organisatie of gebruikersnaam. Pas eventueel `"githubRepo"` aan als de
repo anders heet dan `bakkerrandwijck-static`.

### 3. CDK bootstrappen (per regio, per account)

```bash
cd infra
npm install
npx cdk bootstrap aws://<ACCOUNT_ID>/eu-west-1
npx cdk bootstrap aws://<ACCOUNT_ID>/us-east-1
```

### 4. Eerste deploy

```bash
npx cdk deploy --all
```

`CertStack` (us-east-1) blijft hangen totdat het ACM-certificaat is
gevalideerd. Open ondertussen de **AWS Console → Certificate Manager
(us-east-1)**, klik op het certificaat voor `bakkerrandwijck.nl` en kopieer de
twee CNAME validatie-records (één voor het apex-domein, één voor `www`). Voeg
deze toe bij je registrar (TransIP / Versio / etc.). Validatie duurt meestal
enkele minuten; daarna gaat de deploy verder.

Na succesvolle deploy print CDK vier outputs voor `BakkerRandwijckSiteStack`:

| Output | Gebruik |
| --- | --- |
| `BucketName` | GitHub repo variable `SITE_BUCKET` |
| `DistributionId` | GitHub repo variable `CLOUDFRONT_DISTRIBUTION_ID` |
| `DistributionDomain` | DNS-doel bij registrar (zie stap 5) |
| `DeployRoleArn` | GitHub repo variable `AWS_DEPLOY_ROLE_ARN` |

### 5. DNS bij registrar

Wijs `bakkerrandwijck.nl` en `www.bakkerrandwijck.nl` naar het
`DistributionDomain` (zoiets als `dxxxxxxxx.cloudfront.net`):

- `www.bakkerrandwijck.nl` → **CNAME** naar `<DistributionDomain>`
- `bakkerrandwijck.nl` (apex) → **ALIAS / ANAME / CNAME-flattening** naar
  `<DistributionDomain>` (TransIP en Versio ondersteunen dit; bij een
  registrar zonder ALIAS-support raden we aan het apex-domein door te zetten
  naar `www`)

### 6. GitHub repo variables zetten

Repo → Settings → Secrets and variables → Actions → **Variables** tab:

- `AWS_DEPLOY_ROLE_ARN` — uit CDK-output
- `SITE_BUCKET` — uit CDK-output
- `CLOUDFRONT_DISTRIBUTION_ID` — uit CDK-output

(Of via CLI: `gh variable set AWS_DEPLOY_ROLE_ARN --body "<arn>"` etc.)

### 7. Deploy

Push naar `main` — de `Deploy`-workflow bouwt de site en synct naar S3 +
invalideert de CloudFront-cache.

## Architectuur

```
GitHub push to main
        │
        ▼
GitHub Actions (OIDC → IAM role)
        │
        ├── aws s3 sync ──▶  S3 bucket (privé, OAC)
        │                          │
        └── cloudfront                ▼
            create-invalidation  CloudFront distribution
                                      │
                              bakkerrandwijck.nl
                              www.bakkerrandwijck.nl
```

## Stacks

- **`BakkerRandwijckCertStack`** (us-east-1) — alleen het ACM-certificaat,
  vereist door CloudFront in deze regio.
- **`BakkerRandwijckSiteStack`** (eu-west-1) — S3 bucket, CloudFront
  distribution, GitHub OIDC provider, deploy-role.

Cross-region referenties verlopen via `crossRegionReferences: true` (CDK
zet de cert-ARN automatisch in een SSM-parameter en leest die uit in de
andere regio).

## De afscheidspagina aanpassen

Tekst en styling staan in:

- `frontend/src/App.tsx` — content (Nederlands)
- `frontend/src/App.css` — styling
- `frontend/index.html` — `<title>`, meta-tags, OG-tags
