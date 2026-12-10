/**
 * Normalizes concise DSA problem tuples into full CodingProblem schema documents.
 */
export function buildProblems(category, specs) {
  return specs.map((spec) => {
    const [
      title,
      slug,
      difficulty,
      functionName,
      params,
      description,
      constraints,
      rawCases,
      hint,
      editorialSolution,
    ] = spec;

    const testCases = rawCases.map((tc, idx) => {
      const [inputArgs, expectedOutput, explanation = ''] = tc;
      const displayInput = inputArgs.map((arg) => JSON.stringify(arg)).join(', ');
      const displayExpected = JSON.stringify(expectedOutput);
      return {
        inputArgs,
        expectedOutput,
        displayInput,
        displayExpected,
        isHidden: idx >= 2,
        _explanation: explanation,
      };
    });

    const examples = testCases.slice(0, 2).map((tc) => ({
      input: tc.displayInput,
      output: tc.displayExpected,
      explanation: tc._explanation || '',
    }));

    return {
      title,
      slug,
      difficulty,
      category,
      functionName,
      description,
      constraints,
      examples,
      starterCode: {
        javascript: `function ${functionName}(${params}) {\n  // Write your solution here\n  \n}`,
        python: `def ${functionName}(${params}):\n    # Write your solution here\n    pass`,
      },
      testCases: testCases.map(({ _explanation, ...rest }) => rest),
      hints: Array.isArray(hint) ? hint : [hint],
      editorialSolution,
      isPublished: true,
    };
  });
}
