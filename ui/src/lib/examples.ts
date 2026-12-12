/** Example questions for the empty state, each exercising a different
 * pipeline path. STARTERS doubles as the in-scope suggestions offered after
 * a decline, so recovery is one click. */
export const STARTERS = [
  'How much notice must I give before ending my lease?',
  'Can my landlord keep my deposit?',
]

export const EXAMPLES: Array<{ question: string; path: string }> = [
  ...STARTERS.map((question) => ({ question, path: 'gets a cited answer' })),
  { question: 'What is the best pizza place in Berlin?', path: 'declined - not rental law' },
  { question: 'Wie lange ist die Kündigungsfrist für meine Wohnung?', path: 'German question, German answer' },
]
