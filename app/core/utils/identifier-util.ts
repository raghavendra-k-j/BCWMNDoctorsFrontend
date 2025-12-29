export type IdentifierType = 'email' | 'phone' | 'unknow';

/**
 * Determines the type of identifier: email, phone, or unknow (which we consider as username).
 * 
 * @param identifier The identifier string to check
 * @returns 'email' | 'phone' | 'unknow'
 */
export function getIdentifierType(identifier: string | null | undefined): IdentifierType {
  const id = (identifier ?? '').trim();

  if (!id) {
    return 'unknow';
  }

  // Simple email regex: checks for @ and a dot after it
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(id)) {
    return 'email';
  }

  // Simple phone regex: checks if it contains only digits, spaces, and common phone symbols
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  const digitCount = id.replace(/\D/g, '').length;

  if (phoneRegex.test(id) && digitCount >= 7) {
    return 'phone';
  }

  return 'unknow';
}