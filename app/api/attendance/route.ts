import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

export async function GET() {
  try {
    const attendance = await prisma.attendanceSetting.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json(attendance || { googleFormUrl: '', description: '', isActive: false });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil link absensi.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { googleFormUrl, description, isActive } = await req.json();

    if (!googleFormUrl) {
      return NextResponse.json({ error: 'URL Google Form wajib diisi.' }, { status: 400 });
    }

    // Deactivate previous active settings
    if (isActive !== false) {
      await prisma.attendanceSetting.updateMany({
        data: { isActive: false },
      });
    }

    const setting = await prisma.attendanceSetting.create({
      data: {
        googleFormUrl,
        description,
        isActive: isActive !== false,
      },
    });

    return NextResponse.json(setting, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal menyimpan link absensi.' }, { status: 500 });
  }
}
