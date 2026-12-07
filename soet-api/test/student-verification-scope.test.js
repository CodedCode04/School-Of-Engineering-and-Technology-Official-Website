import test from 'node:test';
import assert from 'node:assert/strict';
import { canHodAccessBranch, isBranchScopedHod } from '../src/utils/studentVerificationScope.js';

test('HOD verification stays branch-scoped unless an admin grants all-branch access', () => {
    const scopedHod = { role: 'hod', branch: 'btech-branch' };
    const allBranchHod = { ...scopedHod, canVerifyAllBranches: true };

    assert.equal(isBranchScopedHod(scopedHod), true);
    assert.equal(canHodAccessBranch(scopedHod, 'btech-branch'), true);
    assert.equal(canHodAccessBranch(scopedHod, 'diploma-branch'), false);

    assert.equal(isBranchScopedHod(allBranchHod), false);
    assert.equal(canHodAccessBranch(allBranchHod, 'diploma-branch'), true);
    assert.equal(canHodAccessBranch({ role: 'admin' }, 'diploma-branch'), true);
});
