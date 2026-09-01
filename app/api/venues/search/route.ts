import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q');

  if (!query || query.trim().length < 2) {
    return NextResponse.json([]);
  }

  try {
    // Primary: Nominatim with Indonesia scope and User-Agent
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query.trim()
    )}&countrycodes=id&limit=8&addressdetails=1`;

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'KolbakAppsMiniSoccer/1.0 (contact@kolbakapps.local)',
        'Accept-Language': 'id-ID,id;q=0.9,en;q=0.8',
      },
    });

    if (!res.ok) {
      // Fallback: Photon Komoot Geocoder API
      const fallbackUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query.trim())}&limit=8`;
      const fbRes = await fetch(fallbackUrl);
      const fbData = await fbRes.json();
      const results = (fbData.features || []).map((f: any) => ({
        display_name: [f.properties.name, f.properties.city, f.properties.state, 'Indonesia']
          .filter(Boolean)
          .join(', '),
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
      }));
      return NextResponse.json(results);
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Location search proxy error:', error);
    return NextResponse.json([]);
  }
}
