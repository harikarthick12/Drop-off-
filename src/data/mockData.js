export const ONBOARDING_STEPS = [
  {
    id: 1,
    name: "Enter Email",
    description: "Start your journey by providing your primary email address.",
    type: "email",
    baseFriction: 0.05, // 5% base drop-off
    fields: ["email"],
  },
  {
    id: 2,
    name: "OTP Verification",
    description: "Verify your email with the 6-digit code sent to you.",
    type: "otp",
    baseFriction: 0.25, // 25% base drop-off (high friction)
    fields: ["otp"],
  },
  {
    id: 3,
    name: "KYC / Document Upload",
    description: "Upload a government-issued ID to verify your identity.",
    type: "kyc",
    baseFriction: 0.15, // 15% drop-off (technical/cognitive)
    fields: ["document"],
  },
  {
    id: 4,
    name: "Profile Completion",
    description: "Tell us more about yourself to personalize your experience.",
    type: "profile",
    baseFriction: 0.10, // 10% drop-off (cognitive/interest)
    fields: ["fullName", "username"],
  },
];

export const DROP_OFF_REASONS = {
  FRICTION: {
    label: "Friction",
    description: "Flow is too long or requires too much effort.",
    color: "bg-orange-500",
  },
  TECHNICAL: {
    label: "Technical Issue",
    description: "Server delays, validation errors, or loading timeouts.",
    color: "bg-red-500",
  },
  TRUST: {
    label: "Trust Issue",
    description: "Sensitivity of requested data causes hesitation.",
    color: "bg-blue-500",
  },
  COGNITIVE: {
    label: "Cognitive Disconnect",
    description: "Instructions are unclear or user is confused.",
    color: "bg-purple-500",
  },
};

export const INITIAL_STATS = ONBOARDING_STEPS.reduce((acc, step) => ({
  ...acc,
  [step.id]: {
    name: step.name,
    visits: 0,
    completions: 0,
    drops: 0,
    retries: 0,
    avgTime: 0,
    totalTime: 0,
    reasons: {
      FRICTION: 0,
      TECHNICAL: 0,
      TRUST: 0,
      COGNITIVE: 0,
    }
  }
}), {});
