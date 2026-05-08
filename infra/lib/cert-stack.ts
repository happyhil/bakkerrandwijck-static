import * as cdk from 'aws-cdk-lib';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import { Construct } from 'constructs';

export interface CertStackProps extends cdk.StackProps {
  readonly domainName: string;
}

/**
 * CloudFront requires its viewer certificate to live in us-east-1.
 * This stack exists solely to host that certificate; SiteStack consumes it
 * cross-region via `crossRegionReferences: true`.
 */
export class CertStack extends cdk.Stack {
  readonly certificate: acm.ICertificate;

  constructor(scope: Construct, id: string, props: CertStackProps) {
    super(scope, id, props);

    const cert = new acm.Certificate(this, 'SiteCertificate', {
      domainName: props.domainName,
      subjectAlternativeNames: [`www.${props.domainName}`],
      validation: acm.CertificateValidation.fromDns(),
    });

    this.certificate = cert;

    new cdk.CfnOutput(this, 'CertificateArn', {
      value: cert.certificateArn,
      description: 'ACM certificate ARN (us-east-1, for CloudFront)',
    });

    new cdk.CfnOutput(this, 'ValidationInstructions', {
      value:
        'Open ACM in us-east-1 → this certificate → copy the CNAME name/value pair(s) for each domain and add them at your DNS registrar. Validation usually completes within a few minutes.',
      description: 'How to validate the certificate',
    });
  }
}
