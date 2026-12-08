import { isEmail, ValidateBy } from 'class-validator';

// O `IsByteLength` e o `IsEmail` do class-validator medem bytes com `encodeURI`, que lança
// `URI malformed` num surrogate isolado: o pedido virava 500 em vez de ser avaliado.

/** 72 bytes é o limite do bcrypt: o que passar disso seria ignorado em silêncio. */
export const FitsBcrypt = () =>
  ValidateBy({
    name: 'fitsBcrypt',
    validator: {
      validate: (value: unknown) => typeof value === 'string' && Buffer.byteLength(value) <= 72,
    },
  });

/** `IsEmail` sem exigir domínio de topo, recusando antes o texto com surrogate isolado. */
export const IsEmailAddress = () =>
  ValidateBy({
    name: 'isEmailAddress',
    validator: {
      validate: (value: unknown) =>
        typeof value === 'string' &&
        // Na ida e volta por UTF-8 o surrogate isolado vira U+FFFD.
        Buffer.from(value).toString() === value &&
        isEmail(value, { require_tld: false }),
    },
  });
