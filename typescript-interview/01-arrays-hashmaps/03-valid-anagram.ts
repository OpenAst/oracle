
/*
==================================================
PROBLEM 3: VALID ANAGRAM
Difficulty: Easy
Topics: Strings, Hash Map
==================================================

PROBLEM DESCRIPTION:

Given two strings `s` and `t`, determine whether
`t` is an anagram of `s`.

An anagram is a word or phrase formed by
rearranging the letters of another word or phrase.

Both strings must contain exactly the same
characters with the same frequency.

Return true if they are anagrams.
Otherwise, return false.

EXAMPLES:

Example 1:
Input: s = "listen", t = "silent"
Output: true

Example 2:
Input: s = "hello", t = "world"
Output: false

Example 3:
Input: s = "aacc", t = "ccac"
Output: false

CONSTRAINTS:1

- 1 <= s.length, t.length <= 100000
- s and t consist of lowercase English letters.

EXPECTED COMPLEXITY:
Not specified. Try to find an efficient solution.

==================================================
YOUR IMPLEMENTATION
==================================================
*/

function isAnagram(s: string, t: string): boolean {

    // Your solution here
    const map = new Map<string, number>();

    if (s.length !== t.length) {
        return false;
    }

    for (const char of s) {
        const count = (map.get(char) ?? 0) + 1;
        map.set(char, count);
    }

    for (const char of t) {
        if (!map.has(char)) {
            return false;
        }

        if (map.get(char) === 0) {
            return false;
        }

        let count = map.get(char) ?? 0;
        count--;
        map.set(char, count);
    }
    

    return true;
}


// TEST CASES

console.log(isAnagram("listen", "silent"));
// Expected: true

console.log(isAnagram("hello", "world"));
// Expected: false

console.log(isAnagram("aacc", "ccac"));
// Expected: false

console.log(isAnagram("anagram", "nagaram"));
// Expected: true
