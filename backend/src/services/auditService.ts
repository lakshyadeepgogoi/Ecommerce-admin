import AuditLog from '../models/AuditLog';

interface AuditLogEntry {
    userId: string;
    userName: string;
    userEmail: string;
    action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGIN_FAILED';
    resource: string;
    resourceId?: string;
    changes?: Record<string, { from: any; to: any }>;
    ipAddress?: string;
}

export const createAuditLog = async (entry: AuditLogEntry): Promise<void> => {
    try {
        await AuditLog.create({
            userId: entry.userId,
            userName: entry.userName,
            userEmail: entry.userEmail,
            action: entry.action,
            resource: entry.resource,
            resourceId: entry.resourceId || null,
            changes: entry.changes || {},
            ipAddress: entry.ipAddress || 'unknown',
            timestamp: new Date(),
        });
    } catch (error) {
        console.error('Failed to create audit log:', error);
    }
};

export const calculateChanges = (
    oldData: Record<string, any>,
    newData: Record<string, any>,
    fields: string[]
): Record<string, { from: any; to: any }> => {
    const changes: Record<string, { from: any; to: any }> = {};

    for (const field of fields) {
        if (newData[field] !== undefined && oldData[field] !== newData[field]) {
            changes[field] = {
                from: oldData[field],
                to: newData[field],
            };
        }
    }

    return changes;
};
