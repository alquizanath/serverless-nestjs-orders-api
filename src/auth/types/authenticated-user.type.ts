import { UserRole } from './stored-user.type';

export type AuthenticatedUser = {
  id: string;
  email: string;
  role: UserRole;
};
