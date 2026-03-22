import { NextResponse } from 'next/server';
import { getUsers } from '@/lib/serverStore';

export function GET() {
  return NextResponse.json(getUsers());
}
