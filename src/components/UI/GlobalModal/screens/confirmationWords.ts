/** Puts the question itself in big letters: "Are you sure you want to delete Dana?" becomes "Delete Dana?" */
export const wordsOf = (title: string, message: string, description?: string) => {
  if (!message.endsWith('?')) return { title, text: [message, description].filter(Boolean).join(' ') };
  const short = message.replace(/^Are you sure you want to /, '');
  return { title: short.charAt(0).toUpperCase() + short.slice(1), text: description };
};
