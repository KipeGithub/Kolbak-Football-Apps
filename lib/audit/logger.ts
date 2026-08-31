import { prisma } from '@/lib/db/prisma';

export async function logAuditAction(params: {
  userId?: string;
  action: string;
  entity: string;
  entityId?: string;
  description: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId,
        description: params.description,
      },
    });
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}
