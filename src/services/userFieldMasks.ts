/**
 * Fields requested when reading user documents over the Firestore REST API.
 * The plaintext password field is intentionally absent: the Firebase Web SDK
 * cannot project fields, so the account list is read with an explicit mask.
 */
export const USER_FIELD_MASKS = [
  'userId',
  'username',
  'email',
  'disabled',
  'disabled_at',
  'registered_at',
  'created_at',
  'logged_in_at',
  'email_update_at',
  'password_update_at',
  'currencies.total_water',
  'currencies.used_water',
  'unlocked_skills',
] as const;
