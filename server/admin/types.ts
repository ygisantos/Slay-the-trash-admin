export interface AdminAccountRecord {
  username: string;
  passwordHash: string;
  passwordSalt: string;
  disabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

export interface AdminAccountsFile {
  version: 1;
  admins: AdminAccountRecord[];
}

export interface AdminPublicAccount {
  username: string;
  disabled: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}
