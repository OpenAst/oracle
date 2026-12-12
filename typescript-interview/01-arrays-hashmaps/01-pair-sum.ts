
/*
==================================================
PROBLEM 1: PAIR SUM EXISTS
Difficulty: Easy
Topics: Arrays, Hash Set
==================================================

PROBLEM DESCRIPTION:

You are given an integer array `nums` and an
integer `target`.

Determine whether there are two distinct elements
in `nums` whose sum equals `target`.

Return true if such a pair exists.
Otherwise, return false.

EXAMPLES:

Example 1:
Input: nums = [2, 7, 11, 15], target = 9
Output: true
Explanation: 2 + 7 = 9

Example 2:
Input: nums = [1, 3, 5, 8], target = 10
Output: false

Example 3:
Input: nums = [4, 4], target = 8
Output: true

CONSTRAINTS:

- 2 <= nums.length <= 100000
- -10^9 <= nums[i] <= 10^9
- -10^9 <= target <= 10^9

EXPECTED COMPLEXITY:
Not specified. Try to find an efficient solution.

==================================================
YOUR IMPLEMENTATION
==================================================
*/

function pairSumExists(
    nums: number[],
    target: number
): boolean {

    // Your solution here
    const sorted = [...nums].sort((a,b) => a - b);
    
    let i = 0;
    let j = sorted.length - 1;

    while (i < j) {
        const sum = sorted[i] + sorted[j];

        if (sum > target) {
            j--;
        } else if (sum < target) {
            i++;
        } else {
            return true
        }
    }
    return false;

}


// TEST CASES

console.log(pairSumExists([2, 7, 11, 15], 9));
// Expected: true

console.log(pairSumExists([1, 3, 5, 8], 10));
// Expected: false

console.log(pairSumExists([4, 4], 8));
// Expected: true

console.log(pairSumExists([1, 2], 10));

console.log(pairSumExists([3, 3, 3], 6));