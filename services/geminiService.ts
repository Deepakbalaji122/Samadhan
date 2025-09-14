
import { Severity } from '../types';

// This is a MOCK service that simulates a call to the Gemini API.
// In a real application, this would use `@google/genai` to call the model.
export const getSeverityFromDescription = async (description: string): Promise<Severity> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const lowerCaseDescription = description.toLowerCase();

  if (/\b(urgent|fire|danger|unsafe|hazard|leak|accident)\b/.test(lowerCaseDescription)) {
    return Severity.High;
  }
  if (/\b(broken|overflow|damage|dirty|blockage|loud|faulty)\b/.test(lowerCaseDescription)) {
    return Severity.Medium;
  }
  
  return Severity.Low;
};
