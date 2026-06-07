export async function calculate(
  exp: string
) {
  if (typeof exp !== "string") {
    throw new Error(
      "Expression must be a string"
    );
  }

  const result = Function(
    `"use strict"; return (${exp})`
  )();

  return {
    expression: exp,
    result,
  };
}