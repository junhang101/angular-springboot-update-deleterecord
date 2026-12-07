export interface User {
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  affiliation: string;
  category: string;
  country: string;
  orcid?: string;
  is_email_verified?: boolean;
}
