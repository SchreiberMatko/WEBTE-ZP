// Checks whether the equation is true. Plain functions only, no React in this file.

// Works out a sequence without =, < and >, for example "-10+2*3".
function calculate(sequence: string) {
  // The parts to add together: "-10" and "+2*3".
  const parts = sequence.match(/[+-]?[^+-]+/g) ?? [];
  return parts.reduce((sum, part) => {
    // The numbers of one part, each with the * or / before it: "+2" and "*3".
    const numbers = part.match(/[*/]?[+-]?\d+/g) ?? [];
    const value = numbers.reduce((result, number) => {
      if (number[0] === '*') return result * Number(number.slice(1));
      if (number[0] === '/') return result / Number(number.slice(1));
      return Number(number);
    }, 0);
    return sum + value;
  }, 0);
}

function isTrue(left: number, sign: string, right: number) {
  const difference = left - right;
  if (!Number.isFinite(difference)) return false; // something was divided by 0
  // Computers round numbers like 1/3, so a tiny difference counts as equal.
  const equal = Math.abs(difference) < 1e-9;
  if (sign === '=') return equal;
  return !equal && (sign === '<' ? difference < 0 : difference > 0);
}

// Returns what is wrong with the equation, or null when it is true. "comparisons"
// is only for the message: Roman equations have no < and >.
// In the patterns, \D is anything but a digit, so a sign.
export function checkEquation(equation: string, comparisons = '=, < or >'): string | null {
  if (/\D$/.test(equation)) return 'The equation cannot end with a sign.';
  if (/^[^\d+-]/.test(equation)) return 'The equation can only start with a number, + or -.';
  // Only a - can follow another sign, and only after =, < or >, as in 5>-2.
  if (/[-+*/]\D|[=<>][^\d-]/.test(equation)) return 'There cannot be two or more signs in a row.';

  const signs = equation.match(/[=<>]/g);
  if (!signs) return `The equation needs ${comparisons}.`;

  // signs[i] is between values[i] and values[i + 1].
  const values = equation.split(/[=<>]/).map(calculate);
  const correct = signs.every((sign, i) => isTrue(values[i], sign, values[i + 1]));
  return correct ? null : 'The equation is not true.';
}
