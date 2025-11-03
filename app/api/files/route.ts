import { client } from '@/utils/openai';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { data, error } = await client.rpc('aggregate_files_by_name');

    if (error) {
      console.error('Error fetching data from Supabase:', error);
      throw new Error(error.message);
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Error in GET request:', err);
    return NextResponse.json(
      { message: 'Failed to fetch files' },
      { status: 500 }
    );
  }
}
