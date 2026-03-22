import { NextResponse } from 'next/server';
import { updateNote, deleteNote } from '@/lib/serverStore';
import { UpdateNotePayload } from '@/services/types';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const payload: UpdateNotePayload = await req.json();
    const note = updateNote(params.id, payload);
    return NextResponse.json(note);
  } catch {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  }
}

export function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    deleteNote(params.id);
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  }
}
