import { validatePassword } from "random-pwd-gen/core";

const policy = { minLength: 16, minNumbers: 2 };
const feedback = {
  MIN_LENGTH: `Use at least ${policy.minLength} characters.`,
  MIN_NUMBERS: `Include at least ${policy.minNumbers} digits.`,
};

const result = validatePassword("demo", policy);
for (const code of result.errors) {
  console.log(feedback[code] ?? "Check the password requirements.");
}
