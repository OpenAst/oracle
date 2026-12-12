
/*
==================================================
PROBLEM 5: MOVE ALL ZEROES TO END
Difficulty: Easy
Topics: Arrays, Two Pointers
==================================================

PROBLEM DESCRIPTION:

Given an integer array `nums`, move all zeroes
to the end of the array while maintaining the
relative order of the non-zero elements.

You must perform this operation in-place,
without making a copy of the array.

EXAMPLES:

Example 1:
Input: nums = [0, 1, 0, 3, 12]
Output: [1, 3, 12, 0, 0]

Example 2:
Input: nums = [0]
Output: [0]

Example 3:
Input: nums = [1, 2, 3]
Output: [1, 2, 3]

Example 4:
Input: nums = [0, 0, 1, 0, 2]
Output: [1, 2, 0, 0, 0]

CONSTRAINTS:

- 1 <= nums.length <= 100000
- -2^31 <= nums[i] <= 2^31 - 1

EXPECTED COMPLEXITY:
Try to achieve O(n) time and O(1) extra space.

==================================================
YOUR IMPLEMENTATION
==================================================
*/

function moveZeroes(nums: number[]): void {
    let index = 0;
    // Your solution here
    for (let i = 0; i < nums.length; i++) {
        if (nums[i] !== 0) {
            nums[index] = nums[i];
            index++;
        }
    }

    for (let i = index; i < nums.length; i++) {
        nums[i] = 0;
    }
}


// TEST CASES

const nums1 = [0, 1, 0, 3, 12];
moveZeroes(nums1);
console.log(nums1);
// Expected: [1, 3, 12, 0, 0]

const nums2 = [0];
moveZeroes(nums2);
console.log(nums2);
// Expected: [0]

const nums3 = [1, 2, 3];
moveZeroes(nums3);
console.log(nums3);
// Expected: [1, 2, 3]

const nums4 = [0, 0, 1, 0, 2];
moveZeroes(nums4);
console.log(nums4);
// Expected: [1, 2, 0, 0, 0]
