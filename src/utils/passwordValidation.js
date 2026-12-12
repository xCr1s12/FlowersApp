export function getPasswordRequirements(password) {
  return [
    {
      label: "8 A 72 CARACTERES",
      valid: password.length >= 8 && password.length <= 72,
    },
    { label: "UNA LETRA MAYÚSCULA", valid: /[A-Z]/.test(password) },
    { label: "UN NÚMERO", valid: /\d/.test(password) },
    {
      label: "UN SÍMBOLO",
      valid: /[^\p{L}\p{N}\s]/u.test(password),
    },
  ];
}

export function isPasswordValid(password) {
  const [lengthRequirement, ...otherRequirements] =
    getPasswordRequirements(password);

  return (
    lengthRequirement.valid &&
    otherRequirements.filter((requirement) => requirement.valid).length >= 2
  );
}
