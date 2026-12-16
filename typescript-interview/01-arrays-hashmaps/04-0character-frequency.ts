
/*
==================================================
PROBLEM 4: CHARACTER FREQUENCY
Difficulty: Easy
Topics: Strings, Hash Map
==================================================

PROBLEM DESCRIPTION:

Given a string `s`, return an object containing
the frequency of every character in the string.

Each character should be a key, and its frequency
should be the corresponding value.

The result should be case-sensitive.

EXAMPLES:

Example 1:
Input: s = "hello"

Output:
{
    h: 1,
    e: 1,
    l: 2,
    o: 1
}

Example 2:
Input: s = "banana"

Output:
{
    b: 1,
    a: 3,
    n: 2
}

Example 3:
Input: s = "AaBb"

Output:
{
    A: 1,
    a: 1,
    B: 1,
    b: 1
}

CONSTRAINTS:

- 1 <= s.length <= 100000
- s contains English letters.

EXPECTED COMPLEXITY:
Not specified. Try to find an efficient solution.

==================================================
YOUR IMPLEMENTATION
==================================================
*/

function characterFrequency(
    s: string
): Record<string, number> {

    // Your solution here
    const freqMap: Record<string, number> = {};
    
    for (const char of s) {
        freqMap[char] = (freqMap[char] ?? 0) + 1;
    }
    return freqMap;

}


// TEST CASES

console.log(characterFrequency("hello"));
// Expected: { h: 1, e: 1, l: 2, o: 1 }

console.log(characterFrequency("banana"));
// Expected: { b: 1, a: 3, n: 2 }

console.log(characterFrequency("AaBb"));
// Expected: { A: 1, a: 1, B: 1, b: 1 }
