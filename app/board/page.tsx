import { Board } from '@/components/board/Board';
import { getBoardData } from '@/lib/boardData';

export default function BoardPage() {
  const initialData = getBoardData();

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-gray-900">Sticky Board</h1>
        </div>
        <p className="text-sm text-gray-500">Collaborative brainstorming</p>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Board initialData={initialData} />
      </div>
    </div>
  );
}
