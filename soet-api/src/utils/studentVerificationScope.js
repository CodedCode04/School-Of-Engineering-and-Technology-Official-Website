export const isBranchScopedHod = (user) =>
    user.role === 'hod' && user.canVerifyAllBranches !== true;

export const canHodAccessBranch = (user, branch) => {
    if (!isBranchScopedHod(user)) return true;

    const assignedBranch = user.branch?._id?.toString() || user.branch?.toString();
    const targetBranch = branch?._id?.toString() || branch?.toString();
    return Boolean(assignedBranch && targetBranch && assignedBranch === targetBranch);
};
