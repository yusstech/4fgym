'use server';

import { auth } from '@/auth';
import {
  recordCheckInByToken,
  recordCheckInByMemberId,
  type CheckInResult,
} from '@/server/checkin/record';
import { searchMembers, type MemberSearchHit } from '@/server/checkin/search';

export async function checkInByTokenAction(token: string): Promise<CheckInResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, code: 'invalid_token', message: 'Not signed in.' };
  }
  return recordCheckInByToken(token, session.user.id);
}

export async function checkInByMemberAction(memberId: string): Promise<CheckInResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, code: 'member_not_found', message: 'Not signed in.' };
  }
  return recordCheckInByMemberId(memberId, session.user.id);
}

export async function searchMembersAction(query: string): Promise<MemberSearchHit[]> {
  const session = await auth();
  if (!session?.user?.id) return [];
  return searchMembers(query);
}
