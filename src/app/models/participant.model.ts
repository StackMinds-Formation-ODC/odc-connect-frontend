import { AccountStatus } from './account.model';

export interface Participant {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  date: string;
  status: AccountStatus;
}
