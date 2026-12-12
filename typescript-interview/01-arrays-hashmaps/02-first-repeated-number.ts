
/*
==================================================
PROBLEM 2: FIND FIRST REPEATED NUMBER
Difficulty: Easy
Topics: Arrays, Hash Set
==================================================

PROBLEM DESCRIPTION:

Given an integer array `nums`, return the first
number that appears more than once when traversing
the array from left to right.

If no number is repeated, return -1.

EXAMPLES:

Example 1:
Input: nums = [2, 1, 3, 5, 3, 2]
Output: 3
Explanation: 3 is the first number encountered
that has appeared before.

Example 2:
Input: nums = [1, 2, 3, 4]
Output: -1

Example 3:
Input: nums = [5, 1, 5, 2, 1]
Output: 5

CONSTRAINTS:

- 1 <= nums.length <= 100000
- -10^9 <= nums[i] <= 10^9

EXPECTED COMPLEXITY:
Not specified. Try to find an efficient solution.

==================================================
YOUR IMPLEMENTATION
==================================================
*/

function firstRepeatedNumber(nums: number[]): number {

    // Your solution here
    const seen = new Set();

    for (let i = 0; i < nums.length; i++) {
      if (seen.has(nums[i])) {
        return nums[i];
      } else {
        seen.add(nums[i]);
      }
    }

    return -1;



}


// TEST CASES

console.log(firstRepeatedNumber([2, 1, 3, 5, 3, 2]));
// Expected: 3

console.log(firstRepeatedNumber([1, 2, 3, 4]));
// Expected: -1

console.log(firstRepeatedNumber([5, 1, 5, 2, 1]));
// Expected: 5
console.log(firstRepeatedNumber([4, 7, 2, 7, 4]));
// Expected: 7