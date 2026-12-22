export interface YouthApplicationInput {
  firstName: string;
  lastName: string;
  age: string;
  phone: string;
  email: string;
  motivation: string;
  consent: boolean;
  website?: string;
}

export type YouthApplicationField =
  | 'firstName'
  | 'lastName'
  | 'age'
  | 'phone'
  | 'email'
  | 'motivation'
  | 'consent';

export type YouthApplicationErrors = Partial<Record<YouthApplicationField, string>>;

export interface ValidatedYouthApplication {
  firstName: string;
  lastName: string;
  age: number;
  phone: string;
  email: string;
  motivation: string;
  consent: true;
  projectTag: 'Nākotnes restarts';
}

export interface ValidationResult {
  valid: boolean;
  errors: YouthApplicationErrors;
  sanitized?: ValidatedYouthApplication;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+\d\s\-()]+$/;
const NAME_REGEX = /^[\p{L}\s'\-.]+$/u;

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

function cleanMultilineText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/\r\n/g, '\n').slice(0, maxLength);
}

export function validateYouthApplication(raw: Partial<Record<keyof YouthApplicationInput, unknown>>): ValidationResult {
  const errors: YouthApplicationErrors = {};

  const firstName = cleanText(raw.firstName, 100);
  const lastName = cleanText(raw.lastName, 100);
  const ageStr = cleanText(raw.age, 10);
  const phone = cleanText(raw.phone, 32);
  const email = cleanText(raw.email, 160).toLowerCase();
  const motivation = cleanMultilineText(raw.motivation, 2000);
  const consent = raw.consent === true;

  if (!firstName) {
    errors.firstName = 'Lūdzu, ievadi savu vārdu.';
  } else if (firstName.length < 2) {
    errors.firstName = 'Vārdam jābūt vismaz 2 simbolus garam.';
  } else if (!NAME_REGEX.test(firstName)) {
    errors.firstName = 'Vārdā atļauti tikai burti, atstarpes un defise.';
  }

  if (!lastName) {
    errors.lastName = 'Lūdzu, ievadi savu uzvārdu.';
  } else if (lastName.length < 2) {
    errors.lastName = 'Uzvārdam jābūt vismaz 2 simbolus garam.';
  } else if (!NAME_REGEX.test(lastName)) {
    errors.lastName = 'Uzvārdā atļauti tikai burti, atstarpes un defise.';
  }

  const parsedAge = Number(ageStr);
  if (!ageStr) {
    errors.age = 'Lūdzu, norādi savu vecumu.';
  } else if (!/^\d+$/.test(ageStr) || !Number.isInteger(parsedAge)) {
    errors.age = 'Vecums jānorāda kā vesels skaitlis.';
  } else if (parsedAge < 13 || parsedAge > 99) {
    errors.age = 'Lūdzu, norādi korektu vecumu (13–99 gadi).';
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (!phone) {
    errors.phone = 'Lūdzu, ievadi savu tālruņa numuru.';
  } else if (!PHONE_ALLOWED_REGEX.test(phone) || phoneDigits.length < 8 || phoneDigits.length > 15) {
    errors.phone = 'Lūdzu, ievadi derīgu tālruņa numuru (piem., +371 20000000).';
  }

  if (!email) {
    errors.email = 'Lūdzu, ievadi savu e-pasta adresi.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Lūdzu, ievadi derīgu e-pasta adresi.';
  }

  if (!motivation) {
    errors.motivation = 'Lūdzu, īsi apraksti savas intereses vai motivāciju.';
  } else if (motivation.length < 5) {
    errors.motivation = 'Lūdzu, ieraksti vismaz 5 simbolus.';
  } else if (motivation.length > 2000) {
    errors.motivation = 'Teksts nedrīkst pārsniegt 2000 simbolus.';
  }

  if (!consent) {
    errors.consent = 'Lai iesniegtu pieteikumu, nepieciešama piekrišana datu apstrādei.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      firstName,
      lastName,
      age: parsedAge,
      phone,
      email,
      motivation,
      consent: true,
      projectTag: 'Nākotnes restarts',
    },
  };
}
