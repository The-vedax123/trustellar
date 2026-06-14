export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const CREDENTIAL_TYPES = [
  { value: 'proof_of_humanity', label: 'Proof of Humanity' },
  { value: 'proof_of_kyc', label: 'Proof of KYC' },
  { value: 'proof_of_business', label: 'Proof of Business' },
  { value: 'proof_of_age', label: 'Proof of Age' },
  { value: 'proof_of_residency', label: 'Proof of Residency' },
  { value: 'proof_of_education', label: 'Proof of Education' },
  { value: 'proof_of_relationship', label: 'Proof of Relationship' },
] as const;

export const RELATIONSHIP_TYPES = [
  { value: 'parent_child', label: 'Parent to Child' },
  { value: 'employer_employee', label: 'Employer to Employee' },
  { value: 'school_student', label: 'School to Student' },
  { value: 'business_supplier', label: 'Business to Supplier' },
  { value: 'ngo_beneficiary', label: 'NGO to Beneficiary' },
] as const;

export const INTENT_TYPES = [
  { value: 'family_support', label: 'Family Support' },
  { value: 'business_payment', label: 'Business Payment' },
  { value: 'donation', label: 'Donation' },
  { value: 'school_fees', label: 'School Fees' },
  { value: 'marketplace_purchase', label: 'Marketplace Purchase' },
  { value: 'supplier_payment', label: 'Supplier Payment' },
  { value: 'salary_payment', label: 'Salary Payment' },
  { value: 'loan_repayment', label: 'Loan Repayment' },
] as const;

export function truncateWallet(address: string, chars = 6): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getRiskColor(level: string): string {
  switch (level) {
    case 'low': return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400';
    case 'medium': return 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400';
    case 'high': return 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400';
    case 'critical': return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
    default: return 'text-gray-600 bg-gray-50';
  }
}

export function getStatusBadge(status: string): string {
  switch (status) {
    case 'verified': return 'badge-success';
    case 'pending': return 'badge-warning';
    case 'rejected': return 'badge-danger';
    case 'revoked': return 'badge-danger';
    case 'expired': return 'badge-neutral';
    default: return 'badge-neutral';
  }
}

export function prettify(value: string): string {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export const CREDENTIAL_META: Record<string, { label: string; description: string; issuer: string }> = {
  proof_of_humanity: { label: 'Proof of Humanity', description: 'Confirms a unique, real person controls the wallet.', issuer: 'Identity Verifiers' },
  proof_of_kyc: { label: 'Proof of KYC', description: 'Reusable KYC attestation recognized across apps.', issuer: 'Licensed KYC Providers' },
  proof_of_business: { label: 'Proof of Business', description: 'Verifies a registered, legitimate business entity.', issuer: 'Business Registries' },
  proof_of_age: { label: 'Proof of Age', description: 'Confirms the holder meets an age threshold.', issuer: 'Identity Verifiers' },
  proof_of_residency: { label: 'Proof of Residency', description: 'Attests verified country or region of residence.', issuer: 'Government Partners' },
  proof_of_education: { label: 'Proof of Education', description: 'Verifies an accredited education institution.', issuer: 'Education Authorities' },
  proof_of_relationship: { label: 'Proof of Relationship', description: 'Proves a verified link between two parties.', issuer: 'Relationship Verifiers' },
  proof_of_ngo: { label: 'Proof of NGO', description: 'Verifies a registered non-profit organization.', issuer: 'Charity Registries' },
  proof_of_charity: { label: 'Proof of Charity', description: 'Confirms charitable status for donations.', issuer: 'Charity Registries' },
  proof_of_school: { label: 'Proof of School', description: 'Verifies an accredited school for fee payments.', issuer: 'Education Authorities' },
};

export const RELATIONSHIP_META: Record<string, { label: string; description: string }> = {
  parent_child: { label: 'Parent to Child', description: 'Family guardianship and dependent support.' },
  employer_employee: { label: 'Employer to Employee', description: 'Payroll, salary, and employment verification.' },
  school_student: { label: 'School to Student', description: 'Tuition, stipend, and enrollment links.' },
  business_supplier: { label: 'Business to Supplier', description: 'Procurement and supply-chain payments.' },
  ngo_beneficiary: { label: 'NGO to Beneficiary', description: 'Aid distribution and grant disbursement.' },
};

export function credentialLabel(type: string): string {
  return CREDENTIAL_META[type]?.label ?? prettify(type);
}

export const ROLE_LABELS: Record<string, string> = {
  user: 'User',
  business_user: 'Business',
  verifier: 'Verifier',
  admin: 'Admin',
  developer: 'Developer',
};

export const USER_ROLES = ['user', 'business_user'];

export function roleHome(role?: string): string {
  switch (role) {
    case 'admin': return '/admin';
    case 'verifier': return '/verifier';
    case 'developer': return '/developers';
    default: return '/app';
  }
}

export function roleLabel(role?: string): string {
  return ROLE_LABELS[role ?? 'user'] ?? prettify(role ?? 'user');
}
