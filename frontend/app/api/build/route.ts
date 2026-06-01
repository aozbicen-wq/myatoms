import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { prompt } = await req.json();

  try {
    const res = await fetch('http://localhost:8000/api/build', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });

    const data = await res.json();
    return NextResponse.json({ output: data.output });
  } catch (e) {
    return NextResponse.json({ output: 'Hata olustu.' }, { status: 500 });
  }
}