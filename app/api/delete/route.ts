import { NextRequest, NextResponse } from 'next/server';
import { client } from '@/utils/openai';

interface DocumentFile {
  docId: string;
  fileName: string;
  type: string;
}

export async function DELETE(request: NextRequest) {
  try {
    const { docId } = await request.json();

    // Delete all chunks with the matching docId
    const { error: deleteError } = await client
      .from('documents')
      .delete()
      .eq('metadata->>docId', docId);

    if (deleteError) {
      console.error('Error deleting from Supabase:', deleteError);
      throw new Error(deleteError.message);
    }

    return NextResponse.json(
      { 
        message: 'Document and all associated chunks deleted successfully',
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Delete error:', err);
    return NextResponse.json(
      { message: 'Failed to delete document' },
      { status: 500 }
    );
  }
}