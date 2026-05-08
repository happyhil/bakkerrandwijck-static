#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { CertStack } from '../lib/cert-stack';
import { SiteStack } from '../lib/site-stack';

const app = new cdk.App();

const account =
  process.env.CDK_DEFAULT_ACCOUNT ?? process.env.AWS_ACCOUNT_ID;
if (!account) {
  throw new Error(
    'Account not resolved. Set AWS credentials (CDK_DEFAULT_ACCOUNT) before deploying.',
  );
}

const domainName = app.node.tryGetContext('domainName') as string;
const siteRegion = app.node.tryGetContext('siteRegion') as string;
const certRegion = app.node.tryGetContext('certRegion') as string;
const githubOrg = app.node.tryGetContext('githubOrg') as string;
const githubRepo = app.node.tryGetContext('githubRepo') as string;

if (!domainName || !siteRegion || !certRegion || !githubOrg || !githubRepo) {
  throw new Error(
    'Missing required cdk.json context: domainName, siteRegion, certRegion, githubOrg, githubRepo.',
  );
}
if (githubOrg === 'REPLACE_ME_ORG') {
  throw new Error(
    'Set "githubOrg" in cdk.json (or via -c githubOrg=...) before deploying — needed for the OIDC trust policy.',
  );
}

const certStack = new CertStack(app, 'BakkerRandwijckCertStack', {
  env: { account, region: certRegion },
  crossRegionReferences: true,
  domainName,
});

new SiteStack(app, 'BakkerRandwijckSiteStack', {
  env: { account, region: siteRegion },
  crossRegionReferences: true,
  domainName,
  certificate: certStack.certificate,
  githubOrg,
  githubRepo,
});
