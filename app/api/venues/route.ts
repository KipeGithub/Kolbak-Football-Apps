import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyAuthRequest } from '@/lib/auth/session';

export async function GET() {
  try {
    const venues = await prisma.venue.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(venues);
  } catch (error) {
    return NextResponse.json({ error: 'Gagal mengambil venue.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await verifyAuthRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }

  try {
    const { name, address, latitude, longitude, googleMapsUrl } = await req.json();

    if (!name || !address) {
      return NextResponse.json({ error: 'Nama Venue dan Alamat wajib diisi.' }, { status: 400 });
    }

    const venue = await prisma.venue.create({
      data: {
        name,
        address,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        googleMapsUrl,
      },
    });

    return NextResponse.json(venue, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Gagal membuat venue.' }, { status: 500 });
  }
}
