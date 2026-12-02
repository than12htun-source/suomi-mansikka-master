// App-wide settings. Change them here instead of hunting through components.

export const APP_NAME = 'Suomi Mansikka Master';
export const APP_VERSION = 'v1.0';
export const AUTHOR = 'Than Myint Htun';

// false -> every section is open to everybody; the login on the home page is optional.
// true  -> section pages ask the visitor to log in on the home page first.
export const REQUIRE_LOGIN = false;

export const STORAGE_KEYS = {
  lang: 'smm.lang',
  user: 'smm.user',
  weather: 'smm.weather', // last chosen weather place: a preset city id, or "gps"
};

export const DEFAULT_LANG = 'fi';
export const LANGUAGES = [
  { code: 'fi', label: 'FI 🇫🇮' },
  { code: 'en', label: 'EN 🇬🇧' },
];
