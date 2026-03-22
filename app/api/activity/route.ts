import { NextResponse } from 'next/server';
import { getActivity } from '@/lib/serverStore';

export function GET() {
  return NextResponse.json(getActivity());
}
