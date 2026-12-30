import { countries } from 'countries-list';

const allCountries = Object.entries(countries).map(([code, country]) => ({
  code: code === 'GB' ? 'UK' : code,
  name: country.name
}));

export const countryOptions = allCountries.sort((a, b) =>
  a.name.localeCompare(b.name)
);