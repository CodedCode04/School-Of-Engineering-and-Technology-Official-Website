import Branch from '../models/Branch.js';
import ChatRoom from '../models/ChatRoom.js';

const COMMON_ROOMS = [
    { name: 'Campus Common Room', type: 'general' },
    { name: 'Teachers Group', type: 'teachers' },
    { name: 'HOD Group', type: 'hod' },
    { name: 'Administrative Group', type: 'admin' },
    { name: 'Alumni & Student Network', type: 'alumni' }
];

/** Create any missing common or branch chat room. Existing rooms are untouched. */
export const ensureChatRooms = async () => {
    const existing = await ChatRoom.find().select('type branch').lean();
    const types = new Set(existing.map((room) => room.type));
    const branchIds = new Set(existing.map((room) => room.branch?.toString()).filter(Boolean));
    const branches = await Branch.find().select('name').lean();

    const missing = [
        ...COMMON_ROOMS.filter((room) => !types.has(room.type)),
        ...branches
            .filter((branch) => !branchIds.has(branch._id.toString()))
            .map((branch) => ({ name: `${branch.name} Room`, type: 'branch', branch: branch._id }))
    ];
    if (missing.length > 0) await ChatRoom.insertMany(missing);
    return missing.length;
};
