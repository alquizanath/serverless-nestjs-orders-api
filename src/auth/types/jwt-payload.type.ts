import { UserRole } from './stored-user.type';

export type JwtPayload = {
  sub: string;
  email: string;
  role: UserRole;
};
