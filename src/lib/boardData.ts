import { ActivityEvent, StickyNote, UsersMap } from '@/services/types';
import { getActivity, getNotes, getUsers } from './serverStore';

export interface BoardData {
  notes: StickyNote[];
  users: UsersMap;
  activity: ActivityEvent[];
}

export function getBoardData(): BoardData {
  return {
    notes: getNotes(),
    users: getUsers(),
    activity: getActivity(),
  };
}
