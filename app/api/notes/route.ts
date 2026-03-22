import { NextResponse } from 'next/server';
import { createNote, getNotes } from '@/lib/serverStore';
import { CreateNotePayload } from '@/services/types';

export function GET() {
  return NextResponse.json(getNotes());
}

export async function POST(req: Request) {
  const payload: CreateNotePayload = await req.json();
  const note = createNote(payload);
  return NextResponse.json(note, { status: 201 });
}
