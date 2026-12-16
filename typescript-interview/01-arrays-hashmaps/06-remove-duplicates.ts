
/*
==================================================
PROBLEM 6: REMOVE DUPLICATES FROM SORTED ARRAY
Difficulty: Easy
Topics: Arrays, Two Pointers
==================================================

PROBLEM DESCRIPTION:

Given an integer array `nums` sorted in
non-decreasing order, remove the duplicates
in-place so that each unique element appears
only once.

The relative order of the elements must be
preserved.

Return the number of unique elements, k.

The first k positions of nums must contain the
unique elements in sorted order.

You do not need to modify the elements beyond
the first k positions.

EXAMPLES:

Example 1:
Input: nums = [1, 1, 2]
Output: 2

After removal:
nums = [1, 2, _]

Example 2:
Input: nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
Output: 5

After removal:
nums = [0, 1, 2, 3, 4, _, _, _, _, _]

Example 3:
Input: nums = [1, 2, 3, 4]
Output: 4

CONSTRAINTS:

- 1 <= nums.length <= 30000
- -100 <= nums[i] <= 100
- nums is sorted in non-decreasing order.

EXPECTED COMPLEXITY:
Try to achieve O(n) time and O(1) extra space.

==================================================
YOUR IMPLEMENTATION
==================================================
*/

function removeDuplicates(nums: number[]): number {

    // Your solution here
    let k = 0;

    for (let i = 1; i < nums.length; i++) {
        if (nums[i] !== nums[k]) {
            k++;
            nums[k] = nums[i];
        } 
    }

    return k + 1;

}


// TEST CASES

const nums1 = [1, 1, 2];
console.log(removeDuplicates(nums1), nums1);
// Expected: 2, [1, 2, 2]

const nums2 = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4];
console.log(removeDuplicates(nums2), nums2);
// Expected: 5, [0, 1, 2, 3, 4, ...]

const nums3 = [1, 2, 3, 4];
console.log(removeDuplicates(nums3), nums3);
// Expected: 4, [1, 2, 3, 4]
