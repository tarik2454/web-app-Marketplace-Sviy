export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_PASSWORD_MAX_UTF8_BYTES = 72;
export const AUTH_PASSWORD_LETTER_AND_DIGIT_PATTERN =
  /^(?=.*[A-Za-z])(?=.*\d).+$/;

const utf8Encoder = new TextEncoder();

export function isWithinAuthPasswordByteLimit(password?: string): boolean {
  return (
    password === undefined ||
    utf8Encoder.encode(password).byteLength <= AUTH_PASSWORD_MAX_UTF8_BYTES
  );
}
