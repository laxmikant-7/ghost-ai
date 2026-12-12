function expectedTriggerKeyPrefix() {
  if (process.env.NODE_ENV === "development") {
    return "tr_dev_";
  }

  if (process.env.VERCEL_ENV === "production") {
    return "tr_prod_";
  }

  return null;
}

export function getTriggerConfigurationError() {
  const secretKey = process.env.TRIGGER_SECRET_KEY?.trim();

  if (!secretKey) {
    return "TRIGGER_SECRET_KEY is missing. Add a Trigger.dev Development API key to .env.local.";
  }

  if (!/^[\x00-\x7F]+$/.test(secretKey)) {
    return "TRIGGER_SECRET_KEY contains a non-ASCII placeholder character. Replace it with the complete Trigger.dev API key.";
  }

  const expectedPrefix = expectedTriggerKeyPrefix();

  if (expectedPrefix && !secretKey.startsWith(expectedPrefix)) {
    const environmentName = expectedPrefix === "tr_dev_" ? "development" : "production";
    return `This app is running in ${environmentName}, but TRIGGER_SECRET_KEY is for a different Trigger.dev environment. Use a ${expectedPrefix} key so the matching worker can receive the run.`;
  }

  return null;
}
